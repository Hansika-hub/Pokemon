const { PrismaClient } = require('@prisma/client');
const { getDistanceFromLatLonInKm } = require('../utils/distance');
const prisma = new PrismaClient();
const FINAL_QR_SECRET = process.env.FINAL_QR_SECRET || 'stall-verified-secret';

// Get Leaderboard Helper
const getLeaderboardData = async () => {
    return await prisma.player.findMany({
        where: { isCompleted: true },
        orderBy: { completionTime: 'asc' },
        take: 3,
        select: { name: true, completionTime: true }
    });
};

exports.registerPlayer = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });

        const player = await prisma.player.create({
            data: { name }
        });

        res.json(player);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

exports.getGameState = async (req, res) => {
    try {
        const { playerId } = req.params;
        const player = await prisma.player.findUnique({ where: { id: playerId } });

        if (!player) return res.status(404).json({ error: 'Player not found' });

        if (player.isCompleted) {
            return res.json({
                isCompleted: true,
                player,
                leaderboard: await getLeaderboardData(),
                requiresQr: false
            });
        }

        // Get all pokemon to calculate the next target
        const allPokemon = await prisma.pokemonLocation.findMany({
            orderBy: { sequenceOrder: 'asc' }
        });

        // Ensure we handle completed outside
        const targetPokemon = allPokemon[player.currentPokemonIndex];
        const isLast = player.currentPokemonIndex === allPokemon.length - 1;

        res.json({
            isCompleted: false,
            player,
            targetPokemon,
            requiresQr: isLast
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch game state' });
    }
};

exports.capturePokemon = async (req, res) => {
    try {
        const { playerId, lat, lng, qrContent } = req.body;
        const parsedLat = Number(lat);
        const parsedLng = Number(lng);
        if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
            return res.status(400).json({
                success: false,
                message: 'Valid latitude and longitude are required.'
            });
        }

        const player = await prisma.player.findUnique({ where: { id: playerId } });

        if (!player) return res.status(404).json({ error: 'Player not found' });
        if (player.isCompleted) return res.status(400).json({ error: 'Already completed' });

        const allPokemon = await prisma.pokemonLocation.findMany({
            orderBy: { sequenceOrder: 'asc' }
        });

        const targetPokemon = allPokemon[player.currentPokemonIndex];

        if (!targetPokemon) return res.status(500).json({ error: 'No target pokemon found' });

        // Verify Location
        const dist = getDistanceFromLatLonInKm(
            parsedLat, parsedLng,
            targetPokemon.latitude, targetPokemon.longitude
        );

        console.log(`Player ${player.name} distance to ${targetPokemon.name}: ${dist.toFixed(2)}m`);

        // Check radius (default 10m, or use config)
        if (dist > targetPokemon.unlockRadius) {
            return res.status(400).json({
                success: false,
                message: `Too far! You are ${Math.round(dist)}m away. Get closer!`
            });
        }

        // Anti-cheat: Speed check
        if (player.currentPokemonIndex > 0) {
            const msSinceLastUpdate = new Date().getTime() - new Date(player.updatedAt).getTime();
            if (msSinceLastUpdate < 2000) {
                return res.status(400).json({
                    success: false,
                    message: `Moving suspiciously fast.`
                });
            }
        }

        const isLast = player.currentPokemonIndex === allPokemon.length - 1;

        if (isLast) {
            // Check QR content
            if (qrContent !== FINAL_QR_SECRET) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid QR Code. Please scan the code at our stall.`
                });
            }
        }

        // Update Player
        const updates = {
            currentPokemonIndex: player.currentPokemonIndex + 1
        };

        if (isLast) {
            updates.isCompleted = true;
            updates.endTime = new Date();
            updates.completionTime = updates.endTime.getTime() - player.startTime.getTime();
        }

        await prisma.player.update({
            where: { id: playerId },
            data: updates
        });

        // Emit socket event if completed
        if (isLast) {
            const io = req.app.get('io');
            if (io) {
                const leaderboard = await getLeaderboardData();
                io.emit('leaderboardUpdate', leaderboard);
            }
        }

        res.json({
            success: true,
            isCompleted: isLast,
            message: `Captured ${targetPokemon.name}!`,
            nextPokemon: isLast ? null : allPokemon[player.currentPokemonIndex + 1],
            requiresQr: player.currentPokemonIndex + 1 === allPokemon.length - 1
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Capture failed' });
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const leaderboard = await getLeaderboardData();
        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
}
