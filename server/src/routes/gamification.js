import { Router } from 'express';
import Achievement from '../models/Achievement.js';
import { requireAuth } from '../middleware/auth.js';
import { computeLevelFromXp, getOrCreateProgress } from '../utils/gamification.js';

const router = Router();

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const progress = await getOrCreateProgress(req.user._id);
    const allAchievements = await Achievement.find({}).lean();
    const levelInfo = computeLevelFromXp(progress.xp);

    const unlockedSet = new Set(
      progress.unlockedAchievements.map((u) => String(u.achievement?._id || u.achievement))
    );

    const achievements = allAchievements.map((ach) => ({
      ...ach,
      unlocked: unlockedSet.has(String(ach._id)),
    }));

    res.json({
      progress,
      levelInfo,
      achievements,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
