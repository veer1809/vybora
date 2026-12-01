import mongoose from 'mongoose';

const savedItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemType: {
      type: String,
      required: true,
      enum: ['question', 'starter', 'profile', 'category', 'discovery'],
      index: true,
    },
    refQuestion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    refProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
    },
    refCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    },
    snapshot: {
      title: { type: String, trim: true },
      subtitle: { type: String, trim: true },
      meta: { type: mongoose.Schema.Types.Mixed },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { timestamps: true }
);

savedItemSchema.index({ user: 1, itemType: 1, createdAt: -1 });

export default mongoose.model('SavedItem', savedItemSchema);
