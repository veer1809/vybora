import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    streakDays: { type: Number, default: 1, min: 0 },
    lastActiveDate: { type: String, default: '' },
    unlockedAchievements: [
      {
        achievement: { type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    dailyChallenges: [
      {
        key: String,
        title: String,
        actionType: String,
        target: Number,
        progress: { type: Number, default: 0 },
        xpReward: Number,
        completed: { type: Boolean, default: false },
        date: String,
      },
    ],
    unlockableRewards: [
      {
        key: String,
        title: String,
        description: String,
        unlockedAtLevel: Number,
      },
    ],
    stats: {
      spinsCount: { type: Number, default: 0 },
      questionsGenerated: { type: Number, default: 0 },
      profilesDiscovered: { type: Number, default: 0 },
      conversationsStarted: { type: Number, default: 0 },
      vibeChecksRun: { type: Number, default: 0 },
      savedCount: { type: Number, default: 0 },
      interestsCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('UserProgress', userProgressSchema);
