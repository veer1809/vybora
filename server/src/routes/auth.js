import { Router } from 'express';
import { body } from 'express-validator';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { getOrCreateProgress } from '../utils/gamification.js';

const router = Router();

router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('displayName').optional().trim().isLength({ min: 1, max: 50 }),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const { username, email, password, displayName } = req.body;
      const existing = await User.findOne({ $or: [{ email }, { username: username.toLowerCase() }] });
      if (existing) {
        return res.status(409).json({ error: 'An account with that email or username already exists.' });
      }

      const passwordHash = await User.hashPassword(password);
      const user = await User.create({
        username: username.toLowerCase(),
        email,
        passwordHash,
      });

      const handleBase = username.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      const profile = await Profile.create({
        user: user._id,
        displayName: displayName || username,
        handle: `${handleBase}.${String(user._id).slice(-4)}`,
      });

      const progress = await getOrCreateProgress(user._id);
      const token = signToken(user._id);

      res.status(201).json({
        token,
        user: { id: user._id, username: user.username, email: user.email, preferences: user.preferences },
        profile,
        progress,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+passwordHash');
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const valid = await user.comparePassword(password);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      user.lastLoginAt = new Date();
      await user.save();

      const profile = await Profile.findOne({ user: user._id }).populate({
        path: 'interests',
        populate: { path: 'category' },
      });
      const progress = await getOrCreateProgress(user._id);
      const token = signToken(user._id);

      res.json({
        token,
        user: { id: user._id, username: user.username, email: user.email, preferences: user.preferences },
        profile,
        progress,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate({
      path: 'interests',
      populate: { path: 'category' },
    });
    const progress = await getOrCreateProgress(req.user._id);
    res.json({
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        preferences: req.user.preferences,
      },
      profile,
      progress,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/preferences', requireAuth, async (req, res, next) => {
  try {
    const { soundEnabled, reducedMotion, discoverable } = req.body;
    if (typeof soundEnabled === 'boolean') req.user.preferences.soundEnabled = soundEnabled;
    if (typeof reducedMotion === 'boolean') req.user.preferences.reducedMotion = reducedMotion;
    if (typeof discoverable === 'boolean') req.user.preferences.discoverable = discoverable;
    await req.user.save();
    res.json({ preferences: req.user.preferences });
  } catch (err) {
    next(err);
  }
});

export default router;
