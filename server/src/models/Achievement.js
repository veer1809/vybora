import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: 'Award',
    },
    tier: {
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Obsidian'],
      default: 'Bronze',
    },
    xpReward: {
      type: Number,
      default: 50,
    },
    criteriaType: {
      type: String,
      required: true,
      enum: [
        'spinsCount',
        'questionsGenerated',
        'profilesDiscovered',
        'conversationsStarted',
        'vibeChecksRun',
        'savedCount',
        'interestsCount',
      ],
    },
    threshold: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);
