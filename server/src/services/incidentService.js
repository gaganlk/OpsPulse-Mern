import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { Runbook } from '../models/Runbook.js';
import { ApiError } from '../utils/ApiError.js';

async function assertReferencesExist({ serviceId, runbookId }) {
  if (serviceId) {
    const serviceExists = await Service.exists({ _id: serviceId });
    if (!serviceExists) {
      throw new ApiError(400, 'Referenced service does not exist');
    }
  }
  if (runbookId) {
    const runbookExists = await Runbook.exists({ _id: runbookId });
    if (!runbookExists) {
      throw new ApiError(400, 'Referenced runbook does not exist');
    }
  }
}

export async function listIncidents({ status, severity, serviceId, search } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (serviceId) filter.serviceId = serviceId;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { assignee: { $regex: search, $options: 'i' } },
    ];
  }

  return Incident.find(filter)
    .populate('serviceId', 'name environment status ownerTeam')
    .populate('runbookId', 'title category steps')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getIncidentById(id) {
  const incident = await Incident.findById(id)
    .populate('serviceId', 'name environment status ownerTeam')
    .populate('runbookId', 'title category summary steps')
    .lean();

  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }
  return incident;
}

export async function createIncident(payload) {
  await assertReferencesExist({
    serviceId: payload.serviceId,
    runbookId: payload.runbookId,
  });

  const resolvedAt = payload.status === 'resolved' ? new Date() : null;
  const created = await Incident.create({
    ...payload,
    resolvedAt,
    timeline: [
      {
        message: `Incident created with severity ${payload.severity}`,
        author: payload.assignee || 'On-Call Engineer',
        statusAtTime: payload.status || 'open',
      },
    ],
  });

  return getIncidentById(created._id);
}

export async function updateIncident(id, payload) {
  const existing = await Incident.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Incident not found');
  }

  await assertReferencesExist({
    serviceId: payload.serviceId,
    runbookId: payload.runbookId,
  });

  const { note, author, ...fields } = payload;
  const previousStatus = existing.status;
  const nextStatus = fields.status ?? previousStatus;

  Object.assign(existing, fields);

  if (previousStatus !== 'resolved' && nextStatus === 'resolved') {
    existing.resolvedAt = new Date();
  } else if (previousStatus === 'resolved' && nextStatus !== 'resolved') {
    existing.resolvedAt = null;
  }

  if (fields.status && fields.status !== previousStatus) {
    existing.timeline.push({
      message: note || `Status changed from "${previousStatus}" to "${nextStatus}"`,
      author: author || existing.assignee || 'On-Call Engineer',
      statusAtTime: nextStatus,
    });
  } else if (note) {
    existing.timeline.push({
      message: note,
      author: author || existing.assignee || 'On-Call Engineer',
      statusAtTime: existing.status,
    });
  }

  await existing.save();
  return getIncidentById(existing._id);
}

export async function addTimelineNote(id, { message, author }) {
  const incident = await Incident.findById(id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  incident.timeline.push({
    message,
    author: author || 'On-Call Engineer',
    statusAtTime: incident.status,
  });

  await incident.save();
  return getIncidentById(incident._id);
}

export async function deleteIncident(id) {
  const deleted = await Incident.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new ApiError(404, 'Incident not found');
  }
  return { id };
}
