require('dotenv').config({ path: '../.env' });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Haversine formula offset helper
// Rough approximation: 111,111 meters = 1 degree of latitude
// at the equator, 1 degree of longitude is roughly 111,111 meters. 
// We multiply by Math.cos(lat) for longitude scaling.
const addMetersToCoordinate = (lat, lng, dxMeters, dyMeters) => {
    const r_earth = 6378137;
    const newLat = lat + (dyMeters / r_earth) * (180 / Math.PI);
    const newLng = lng + (dxMeters / r_earth) * (180 / Math.PI) / Math.cos(lat * Math.PI / 180);
    return { lat: newLat, lng: newLng };
};

async function main() {
    const args = process.argv.slice(2);
    if (args.length < 2) {
        console.error("Usage: npm run seed:local <latitude> <longitude>");
        console.error("Example: npm run seed:local 40.7128 -74.0060");
        process.exit(1);
    }

    const baseLat = parseFloat(args[0]);
    const baseLng = parseFloat(args[1]);

    if (isNaN(baseLat) || isNaN(baseLng)) {
        console.error("Invalid coordinates provided.");
        process.exit(1);
    }

    console.log(`\n🌍 Seeding Pokémon around base location: ${baseLat}, ${baseLng}`);

    // Create 4 points at rough distances:
    // 1: 20m East
    // 2: 50m North
    // 3: 80m West
    // 4: 100m South (Stall)
    const points = [
        { dx: 25, dy: 0 },
        { dx: 0, dy: 50 },
        { dx: -70, dy: 0 },
        { dx: 0, dy: -90 },
    ];

    const pokemonData = [
        {
            sequenceOrder: 1,
            name: "Bulbasaur",
            imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
            coord: addMetersToCoordinate(baseLat, baseLng, points[0].dx, points[0].dy)
        },
        {
            sequenceOrder: 2,
            name: "Charmander",
            imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png",
            coord: addMetersToCoordinate(baseLat, baseLng, points[1].dx, points[1].dy)
        },
        {
            sequenceOrder: 3,
            name: "Squirtle",
            imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png",
            coord: addMetersToCoordinate(baseLat, baseLng, points[2].dx, points[2].dy)
        },
        {
            sequenceOrder: 4,
            name: "Pikachu (Stall)",
            imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
            coord: addMetersToCoordinate(baseLat, baseLng, points[3].dx, points[3].dy)
        }
    ];

    console.log('Start seeding ...');

    // Clear existing
    await prisma.pokemonLocation.deleteMany({});

    // Also reset player progress to prevent crashes out of bounds
    await prisma.player.deleteMany({});

    for (const p of pokemonData) {
        const location = await prisma.pokemonLocation.create({
            data: {
                sequenceOrder: p.sequenceOrder,
                name: p.name,
                latitude: p.coord.lat,
                longitude: p.coord.lng,
                imageUrl: p.imageUrl,
                unlockRadius: 15.0 // Setting radius a bit wider for GPS fuzziness
            },
        });
        console.log(`📍 Created ${p.name} at ${p.coord.lat.toFixed(6)}, ${p.coord.lng.toFixed(6)}`);
    }
    console.log('\n✅ Seeding finished. All player progress reset. Reload the page to start!');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
