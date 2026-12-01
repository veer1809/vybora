# VYBORA — Where Conversations Begin

An interactive social discovery platform combining a premium gaming-inspired dark UI with meaningful conversation discovery, 3D WebGL visuals, gamified progression, and transparent Vibe Score telemetry.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, GSAP, Three.js, React Three Fiber, Drei, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator
- **Database:** MongoDB (10 interconnected collections: `Users`, `Profiles`, `Categories`, `Interests`, `Questions`, `SavedItems`, `VibeScores`, `Achievements`, `UserProgress`, `ConversationSessions`)

## Project Structure
```
d:\Code2Chill Project\
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── three/       # HeroArtifact.jsx, ParticleField.jsx
│   │   │   └── ui/          # Navbar, Footer, MagneticButton, TiltCard, CustomCursor, ToastContainer
│   │   ├── context/         # AuthContext, ExperienceContext
│   │   ├── pages/           # Home, Discover, Studio, Roulette, VibeScore, Profile, Saved, Auth
│   │   └── utils/           # api.js, soundEngine.js
│   └── vite.config.js
└── server/                  # Node.js + Express backend
    ├── src/
    │   ├── config/          # db.js
    │   ├── middleware/      # auth.js, validate.js, errorHandler.js
    │   ├── models/          # 10 Mongoose schemas
    │   ├── routes/          # REST API endpoints
    │   ├── seed/            # seedData.js, runSeed.js
    │   └── utils/           # vibeCalculator.js, gamification.js
    └── .env.example
```

## MongoDB Setup
1. Install **MongoDB Community Server** locally (`mongodb://127.0.0.1:27017/vybora`) or create a free **MongoDB Atlas** cluster.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.
   - For local testing without a running `mongod` service, `MONGODB_FALLBACK_MEMORY=true` automatically starts an in-memory MongoDB server.

## Installation & Development
```bash
# 1. Install backend dependencies
cd server
npm install

# 2. Seed database (optional — server also auto-seeds on first boot if empty)
npm run seed

# 3. Start backend dev server (http://localhost:5000)
npm run dev

# 4. In a new terminal, install frontend dependencies & start Vite (http://localhost:5173)
cd ../client
npm install
npm run dev
```

## Production Build & Deployment
```bash
# Build optimized frontend bundle
cd client
npm run build
# Output is in client/dist/

# Start production backend
cd ../server
NODE_ENV=production npm start
```
- **Frontend Deployment:** Deploy `client/dist/` to Vercel, Netlify, or Cloudflare Pages. Set `VITE_API_URL` to your deployed backend `/api` URL.
- **Backend Deployment:** Deploy `server/` to Render, Railway, or Fly.io with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, and `MONGODB_FALLBACK_MEMORY=false`.
