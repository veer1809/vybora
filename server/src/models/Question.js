import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'Icebreaker',
        'Deep',
        'Funny',
        'Would You Rather',
        'This or That',
        'Hypothetical',
        'Personal',
        'Friendship',
        'Random',
      ],
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    optionA: { type: String, trim: true, default: '' },
    optionB: { type: String, trim: true, default: '' },
    depth: {
      type: String,
      enum: ['Light', 'Balanced', 'Deep'],
      default: 'Balanced',
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    likesCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Question', questionSchema);
