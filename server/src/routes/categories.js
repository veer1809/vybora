import { Router } from 'express';
import Category from '../models/Category.js';
import Interest from '../models/Interest.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({}).sort({ order: 1 }).lean();
    const interests = await Interest.find({}).populate('category', 'name slug group').lean();

    const byCategory = {};
    for (const interest of interests) {
      const catId = String(interest.category?._id || interest.category);
      if (!byCategory[catId]) byCategory[catId] = [];
      byCategory[catId].push(interest);
    }

    const enriched = categories.map((c) => ({
      ...c,
      interests: byCategory[String(c._id)] || [],
    }));

    res.json({ categories: enriched, interests });
  } catch (err) {
    next(err);
  }
});

export default router;
