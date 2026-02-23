require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const pokemonData = [
    {
        sequenceOrder: 1,
        name: "Bulbasaur",
        latitude: 12.9716, // Replace with actual fest coordinates
        longitude: 77.5946,
        imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png"
    },
    {
        sequenceOrder: 2,
        name: "Charmander",
        latitude: 12.9718,
        longitude: 77.5948,
        imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png"
    },
    {
        sequenceOrder: 3,
        name: "Squirtle",
        latitude: 12.9720,
        longitude: 77.5950,
        imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png"
    },
    {
        sequenceOrder: 4,
        name: "Pikachu", // Final Pokemon at stall
        latitude: 12.9722,
        longitude: 77.5952,
        imageUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png"
    }
];

async function main() {
    console.log('Start seeding ...');

    // Clear existing
    await prisma.pokemonLocation.deleteMany({});

    for (const p of pokemonData) {
        const location = await prisma.pokemonLocation.create({
            data: p,
        });
        console.log(`Created pokemon with id: ${location.id}`);
    }
    console.log('Seeding finished.');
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
