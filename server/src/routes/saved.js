import { Router } from 'express';
import SavedItem from '../models/SavedItem.js';
import { requireAuth } from '../middleware/auth.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { type = '' } = req.query;
    const filter = { user: req.user._id };
    if (type && type !== 'all') filter.itemType = type;

    const items = await SavedItem.find(filter)
      .populate({ path: 'refQuestion', populate: { path: 'category', select: 'name slug group' } })
      .populate({ path: 'refProfile', populate: { path: 'interests', select: 'name' } })
      .populate('refCategory')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { itemType, refQuestion, refProfile, refCategory, snapshot, notes } = req.body;
    if (!itemType) return res.status(400).json({ error: 'itemType is required' });

    // Prevent exact duplicates for referenced items
    const dupQuery = { user: req.user._id, itemType };
    if (refQuestion) dupQuery.refQuestion = refQuestion;
    else if (refProfile) dupQuery.refProfile = refProfile;
    else if (refCategory) dupQuery.refCategory = refCategory;

    if (refQuestion || refProfile || refCategory) {
      const existing = await SavedItem.findOne(dupQuery);
      if (existing) {
        return res.json({ item: existing, alreadySaved: true });
      }
    }

    const item = await SavedItem.create({
      user: req.user._id,
      itemType,
      refQuestion,
      refProfile,
      refCategory,
      snapshot,
      notes: notes || '',
    });

    const reward = await recordActivity(req.user._id, 'savedCount', 1, 10);
    res.status(201).json({ item, reward });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await SavedItem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Saved item not found' });
    res.json({ deletedId: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
