import { Router } from 'express';
import { body } from 'express-validator';
import Profile from '../models/Profile.js';
import Interest from '../models/Interest.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { calculateVibeScore } from '../utils/vibeCalculator.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

// Discover profiles with search, category/group filters, random mode, and live vibe previews
router.get('/discover', optionalAuth, async (req, res, next) => {
  try {
    const { q = '', group = '', categorySlug = '', style = '', random = 'false' } = req.query;

    let viewerProfile = null;
    if (req.user) {
      viewerProfile = await Profile.findOne({ user: req.user._id }).populate({
        path: 'interests',
        populate: { path: 'category' },
      });
    }

    const query = { isPublic: true };
    if (viewerProfile) {
      query._id = { $ne: viewerProfile._id };
    }
    if (style) {
      query.conversationStyle = style;
    }

    let profiles = await Profile.find(query)
      .populate({
        path: 'interests',
        populate: { path: 'category' },
      })
      .lean();

    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      profiles = profiles.filter(
        (p) =>
          p.displayName.toLowerCase().includes(needle) ||
          p.handle.toLowerCase().includes(needle) ||
          (p.tagline || '').toLowerCase().includes(needle) ||
          (p.bio || '').toLowerCase().includes(needle) ||
          (p.interests || []).some((i) => i.name.toLowerCase().includes(needle))
      );
    }

    if (group) {
      profiles = profiles.filter((p) =>
        (p.interests || []).some((i) => i.category?.group === group)
      );
    }

    if (categorySlug) {
      profiles = profiles.filter((p) =>
        (p.interests || []).some((i) => i.category?.slug === categorySlug)
      );
    }

    // Attach vibe preview & shared interest suggestions
    let enriched = profiles.map((p) => {
      if (viewerProfile) {
        const vibe = calculateVibeScore(viewerProfile, p);
        return { ...p, vibePreview: vibe };
      }
      return { ...p, vibePreview: null };
    });

    if (random === 'true') {
      enriched = enriched.sort(() => Math.random() - 0.5);
    } else if (viewerProfile) {
      enriched.sort((a, b) => (b.vibePreview?.overallScore || 0) - (a.vibePreview?.overallScore || 0));
    }

    if (req.user && enriched.length > 0) {
      await recordActivity(req.user._id, 'profilesDiscovered', 1, 5);
    }

    res.json({ profiles: enriched });
  } catch (err) {
    next(err);
  }
});

// Get current user's profile
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id })
      .populate({ path: 'interests', populate: { path: 'category' } })
      .populate('savedProfiles', 'displayName handle tagline avatarPalette conversationStyle');
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

// Update current user's profile & interests
router.put(
  '/me',
  requireAuth,
  [
    body('displayName').optional().trim().isLength({ min: 1, max: 50 }),
    body('tagline').optional().trim().isLength({ max: 120 }),
    body('bio').optional().trim().isLength({ max: 500 }),
    body('location').optional().trim().isLength({ max: 60 }),
    handleValidation,
  ],
  async (req, res, next) => {
    try {
      const { displayName, tagline, bio, location, conversationStyle, avatarPalette, interestIds, isPublic } = req.body;
      const profile = await Profile.findOne({ user: req.user._id });
      if (!profile) {
        return res.status(404).json({ error: 'Profile not found' });
      }

      if (displayName !== undefined) profile.displayName = displayName;
      if (tagline !== undefined) profile.tagline = tagline;
      if (bio !== undefined) profile.bio = bio;
      if (location !== undefined) profile.location = location;
      if (conversationStyle !== undefined) profile.conversationStyle = conversationStyle;
      if (avatarPalette !== undefined) profile.avatarPalette = avatarPalette;
      if (typeof isPublic === 'boolean') profile.isPublic = isPublic;

      if (Array.isArray(interestIds)) {
        const validInterests = await Interest.find({ _id: { $in: interestIds } }).select('_id');
        profile.interests = validInterests.map((i) => i._id);
      }

      await profile.save();

      const updated = await Profile.findById(profile._id).populate({
        path: 'interests',
        populate: { path: 'category' },
      });

      const reward = await recordActivity(
        req.user._id,
        'interestsCount',
        Math.max(0, (updated.interests?.length || 0)),
        15
      );

      res.json({ profile: updated, reward });
    } catch (err) {
      next(err);
    }
  }
);

// Get single profile by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const profile = await Profile.findById(req.params.id).populate({
      path: 'interests',
      populate: { path: 'category' },
    });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    let vibePreview = null;
    if (req.user) {
      const viewer = await Profile.findOne({ user: req.user._id }).populate({
        path: 'interests',
        populate: { path: 'category' },
      });
      if (viewer) vibePreview = calculateVibeScore(viewer, profile);
    }

    res.json({ profile, vibePreview });
  } catch (err) {
    next(err);
  }
});

export default router;
