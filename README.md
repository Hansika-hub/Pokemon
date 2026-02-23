# PokéPath - Guided Pokémon Trail Game

## Overview
PokéPath is a web-based, mobile-first, real-world location game designed for a sequential guided trail experience. Players must physically travel from a starting point to a final destination (our stall), capturing Pokémon along the way.

## Features
- **Sequential Unlocking**: Pokémon appear one by one; you must capture the current one to reveal the next.
- **Geolocation Verification**: Captures are only allowed when the player is within 10 meters of the target location.
- **Real-time Leaderboard**: See the top 3 fastest players live.
- **QR Verification**: The final capture requires scanning a physical QR code at the stall.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Google Maps/Mapbox, Geolocation API
- **Backend**: Node.js, Express, Socket.io
- **Database**: PostgreSQL (via Prisma)

## Local Setup
1. **Install dependencies**:
   ```bash
   cd client && npm install
   cd ../server && npm install
   ```
2. **Start PostgreSQL**:
   ```bash
   docker compose up -d
   ```
3. **Create env files**:
   - Copy `client/.env.example` to `client/.env`
   - Copy `server/.env.example` to `server/.env`
4. **Prepare the database**:
   ```bash
   cd server
   npx prisma migrate dev --name init
   npx prisma db seed
   ```
5. **Run development servers**:
   - Server: `cd server && npm run dev`
   - Client: `cd client && npm run dev`

## Environment Variables
### `server/.env`
- `PORT=3000`
- `DATABASE_URL=postgresql://postgres:password@localhost:5432/pokepath?schema=public`
- `FINAL_QR_SECRET=stall-verified-secret`

### `client/.env`
- `VITE_API_BASE_URL=http://localhost:3000/api`
- `VITE_SOCKET_URL=http://localhost:3000`
- `VITE_MAPBOX_TOKEN=your_mapbox_access_token`

## Deployment
- Frontend: Vercel / Netlify
- Backend: Railway / Render
