import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { runSeed } from './seed/seedData.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import profileRoutes from './routes/profiles.js';
import questionRoutes from './routes/questions.js';
import rouletteRoutes from './routes/roulette.js';
import vibeRoutes from './routes/vibe.js';
import savedRoutes from './routes/saved.js';
import gamificationRoutes from './routes/gamification.js';
import sessionRoutes from './routes/sessions.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Ensure DB connection and initial seed on serverless cold starts
let initPromise = null;
function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await runSeed({ force: false });
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(async (req, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'VYBORA API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/roulette', rouletteRoutes);
app.use('/api/vibe', vibeRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/sessions', sessionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await ensureInitialized();

  app.listen(PORT, () => {
    console.log(`[VYBORA] Server running on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error('[VYBORA] Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
