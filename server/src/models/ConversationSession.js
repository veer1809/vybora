import mongoose from 'mongoose';

const conversationSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    partnerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    vibeScore: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VibeScore',
    },
    liveVibeMeter: {
      type: Number,
      default: 65,
      min: 0,
      max: 100,
    },
    feedbackHistory: [
      {
        label: { type: String, required: true },
        delta: { type: Number, required: true },
        resultingVibe: { type: Number, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    activeQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export default mongoose.model('ConversationSession', conversationSessionSchema);
