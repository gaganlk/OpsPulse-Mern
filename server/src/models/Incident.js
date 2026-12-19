import mongoose from 'mongoose';

export const INCIDENT_SEVERITIES = ['P1', 'P2', 'P3', 'P4'];
export const INCIDENT_STATUSES = ['open', 'investigating', 'mitigated', 'resolved'];

const timelineEntrySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    author: {
      type: String,
      trim: true,
      default: 'On-Call Engineer',
    },
    statusAtTime: {
      type: String,
      enum: INCIDENT_STATUSES,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: 5,
      maxlength: 2000,
    },
    severity: {
      type: String,
      enum: INCIDENT_SEVERITIES,
      default: 'P2',
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      default: 'open',
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Affected service is required'],
    },
    runbookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Runbook',
      default: null,
    },
    assignee: {
      type: String,
      trim: true,
      default: 'On-Call Engineer',
    },
    rootCause: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ serviceId: 1 });

export const Incident = mongoose.model('Incident', incidentSchema);
