import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    handle: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 32,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Always up for a real conversation.',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Global',
    },
    conversationStyle: {
      type: String,
      enum: ['Deep Thinker', 'Playful Debater', 'Storyteller', 'Curious Explorer', 'Chill Listener'],
      default: 'Curious Explorer',
    },
    avatarPalette: {
      type: String,
      enum: ['obsidian', 'burgundy', 'silver', 'rose'],
      default: 'burgundy',
    },
    interests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interest',
      },
    ],
    savedProfiles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Profile',
      },
    ],
    isPublic: {
      type: Boolean,
      default: true,
    },
    isSeedProfile: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

profileSchema.index({ displayName: 'text', bio: 'text', tagline: 'text' });

export default mongoose.model('Profile', profileSchema);
