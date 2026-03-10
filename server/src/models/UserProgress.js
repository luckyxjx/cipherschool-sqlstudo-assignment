import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true
    },
    sqlQuery: { type: String, default: '' },
    lastAttempt: { type: Date, default: Date.now },
    isCompleted: { type: Boolean, default: false },
    attemptCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, assignmentId: 1 }, { unique: true });

export const UserProgress = mongoose.model('UserProgress', userProgressSchema);
