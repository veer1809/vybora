import { Router } from 'express';
import Question from '../models/Question.js';
import Category from '../models/Category.js';
import { optionalAuth } from '../middleware/auth.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

// Query or generate questions for Conversation Studio
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { type = '', categorySlug = '', depth = '', limit = '12' } = req.query;
    const filter = {};

    if (type && type !== 'All') {
      filter.type = type;
    }
    if (depth && depth !== 'All') {
      filter.depth = depth;
    }
    if (categorySlug && categorySlug !== 'all') {
      const cat = await Category.findOne({ slug: categorySlug });
      if (cat) filter.category = cat._id;
    }

    const questions = await Question.find(filter)
      .populate('category', 'name slug group')
      .limit(Math.min(50, Number(limit) || 12))
      .lean();

    res.json({ questions });
  } catch (err) {
    next(err);
  }
});

// Generate a random question (with optional category & type) and award XP
router.post('/generate', optionalAuth, async (req, res, next) => {
  try {
    const { type = '', categorySlug = '', excludeIds = [] } = req.body || {};
    const filter = {};
    if (type && type !== 'All') filter.type = type;
    if (categorySlug && categorySlug !== 'all') {
      const cat = await Category.findOne({ slug: categorySlug });
      if (cat) filter.category = cat._id;
    }

    let pool = await Question.find(filter).populate('category', 'name slug group').lean();
    if (pool.length === 0) {
      pool = await Question.find({}).populate('category', 'name slug group').lean();
    }

    const filtered = pool.filter((q) => !excludeIds.includes(String(q._id)));
    const source = filtered.length > 0 ? filtered : pool;
    const picked = source[Math.floor(Math.random() * source.length)];

    let reward = null;
    if (req.user) {
      reward = await recordActivity(req.user._id, 'questionsGenerated', 1, 15);
    }

    res.json({ question: picked, reward });
  } catch (err) {
    next(err);
  }
});

export default router;
