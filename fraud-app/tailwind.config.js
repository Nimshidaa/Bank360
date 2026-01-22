/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                danger: '#881337', // Rose 900
                background: '#0f172a', // Slate 900
            }
        },
    },
    plugins: [],
}
