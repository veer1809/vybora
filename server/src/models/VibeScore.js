import mongoose from 'mongoose';

const vibeScoreSchema = new mongoose.Schema(
  {
    viewerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
      index: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      required: true,
      enum: ['A+', 'A', 'B', 'C', 'D', 'F'],
    },
    breakdown: {
      exactShared: { type: Number, required: true, min: 0, max: 100 },
      relatedInterests: { type: Number, required: true, min: 0, max: 100 },
      topicDiversity: { type: Number, required: true, min: 0, max: 100 },
      personalization: { type: Number, required: true, min: 0, max: 100 },
    },
    sharedInterestNames: [{ type: String }],
    relatedPairs: [
      {
        yours: String,
        theirs: String,
      },
    ],
    explanation: {
      type: String,
      required: true,
    },
    calculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

vibeScoreSchema.index({ viewerUser: 1, targetProfile: 1 }, { unique: true });

export default mongoose.model('VibeScore', vibeScoreSchema);
