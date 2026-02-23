import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../services/api';
import socket from '../services/socket';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
    const [playerId, setPlayerId] = useState(localStorage.getItem('playerId'));
    const [player, setPlayer] = useState(null);
    const [targetPokemon, setTargetPokemon] = useState(null);
    const [requiresQr, setRequiresQr] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (playerId) {
            refreshGameState();
        }

        // Listen for leaderboard updates
        socket.on('leaderboardUpdate', (data) => {
            setLeaderboard(data);
        });

        return () => {
            socket.off('leaderboardUpdate');
        };
    }, [playerId]);

    const refreshGameState = async () => {
        if (!playerId) return;

        try {
            setLoading(true);
            const res = await api.getGameState(playerId);
            setPlayer(res.data.player);
            setTargetPokemon(res.data.targetPokemon);
            setRequiresQr(Boolean(res.data.requiresQr));
            setIsCompleted(res.data.isCompleted);
            if (res.data.leaderboard) {
                setLeaderboard(res.data.leaderboard);
            }
        } catch (err) {
            console.error(err);
            if (err.response?.status === 404) {
                localStorage.removeItem('playerId');
                setPlayerId(null);
            }
            setError("Failed to load game state");
        } finally {
            setLoading(false);
        }
    };

    const register = async (name) => {
        try {
            setLoading(true);
            const res = await api.registerPlayer(name);
            localStorage.setItem('playerId', res.data.id);
            setPlayerId(res.data.id);
            setPlayer(res.data);
            // After register, we need to fetch initial game state (target pokemon)
            // refreshGameState will trigger via useEffect on playerId change
            return true;
        } catch (err) {
            setError(err.response?.data?.error || "Registration failed");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const capture = async (lat, lng, qrContent = null) => {
        try {
            const res = await api.capturePokemon({
                playerId,
                lat,
                lng,
                qrContent
            });

            if (res.data.success) {
                // Optimistic update or refetch
                if (res.data.isCompleted) {
                    setIsCompleted(true);
                    setTargetPokemon(null);
                    setRequiresQr(false);
                } else {
                    setTargetPokemon(res.data.nextPokemon);
                    setRequiresQr(Boolean(res.data.requiresQr));
                }
                // Update player progress locally or refetch
                refreshGameState();
                return {
                    success: true,
                    message: res.data.message,
                    isCompleted: res.data.isCompleted
                };
            }
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || err.response?.data?.error || "Capture failed"
            };
        }
    };

    return (
        <GameContext.Provider value={{
            playerId,
            player,
            targetPokemon,
            requiresQr,
            isCompleted,
            leaderboard,
            loading,
            error,
            register,
            capture,
            refreshGameState
        }}>
            {children}
        </GameContext.Provider>
    );
};
