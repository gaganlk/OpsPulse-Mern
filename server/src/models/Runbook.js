import mongoose from 'mongoose';

export const RUNBOOK_CATEGORIES = ['database', 'networking', 'compute', 'deployment', 'security'];

const runbookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Runbook title is required'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: RUNBOOK_CATEGORIES,
      default: 'deployment',
    },
    summary: {
      type: String,
      required: [true, 'Runbook summary is required'],
      trim: true,
      maxlength: 400,
    },
    steps: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one remediation step is required',
      },
    },
    tags: {
      type: [String],
      default: [],
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      default: null,
    },
  },
  { timestamps: true }
);

runbookSchema.index({ category: 1 });

export const Runbook = mongoose.model('Runbook', runbookSchema);
