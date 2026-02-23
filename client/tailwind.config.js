/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'poke-red': '#FF0000',
                'poke-blue': '#3B4CCA',
                'poke-yellow': '#FFDE00',
                'poke-dark': '#212121',
            },
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
                gaming: ['"Press Start 2P"', 'cursive'],
            },
            animation: {
                'bounce-slow': 'bounce 3s infinite',
            }
        },
    },
    plugins: [],
}
