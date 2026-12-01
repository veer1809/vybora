import { Router } from 'express';
import Category from '../models/Category.js';
import Question from '../models/Question.js';
import { optionalAuth } from '../middleware/auth.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

// Spin the Conversation Roulette: picks a random category + random question
router.post('/spin', optionalAuth, async (req, res, next) => {
  try {
    const { preferredGroup = '' } = req.body || {};
    const catFilter = preferredGroup ? { group: preferredGroup } : {};
    const categories = await Category.find(catFilter).lean();

    if (categories.length === 0) {
      return res.status(404).json({ error: 'No categories available for roulette.' });
    }

    // Pick a category that has questions if possible
    const allQuestions = await Question.find({}).populate('category', 'name slug group').lean();
    const catIdsWithQ = new Set(allQuestions.map((q) => String(q.category?._id || q.category)));
    const eligibleCats = categories.filter((c) => catIdsWithQ.has(String(c._id)));
    const catPool = eligibleCats.length > 0 ? eligibleCats : categories;

    const selectedCategory = catPool[Math.floor(Math.random() * catPool.length)];
    const catQuestions = allQuestions.filter(
      (q) => String(q.category?._id || q.category) === String(selectedCategory._id)
    );
    const questionPool = catQuestions.length > 0 ? catQuestions : allQuestions;
    const selectedQuestion = questionPool[Math.floor(Math.random() * questionPool.length)];

    let reward = null;
    if (req.user) {
      reward = await recordActivity(req.user._id, 'spinsCount', 1, 25);
    }

    res.json({
      category: selectedCategory,
      question: selectedQuestion,
      reward,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
