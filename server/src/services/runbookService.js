import { Runbook } from '../models/Runbook.js';
import { Service } from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';

export async function listRunbooks({ category, serviceId, search } = {}) {
  const filter = {};
  if (category) filter.category = category;
  if (serviceId) filter.serviceId = serviceId;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { summary: { $regex: search, $options: 'i' } },
      { tags: { $elemMatch: { $regex: search, $options: 'i' } } },
    ];
  }

  return Runbook.find(filter)
    .populate('serviceId', 'name environment')
    .sort({ updatedAt: -1 })
    .lean();
}

export async function getRunbookById(id) {
  const runbook = await Runbook.findById(id)
    .populate('serviceId', 'name environment')
    .lean();
  if (!runbook) {
    throw new ApiError(404, 'Runbook not found');
  }
  return runbook;
}

async function assertServiceExists(serviceId) {
  if (!serviceId) return;
  const exists = await Service.exists({ _id: serviceId });
  if (!exists) {
    throw new ApiError(400, 'Referenced service does not exist');
  }
}

export async function createRunbook(payload) {
  await assertServiceExists(payload.serviceId);
  const created = await Runbook.create(payload);
  return Runbook.findById(created._id).populate('serviceId', 'name environment').lean();
}

export async function updateRunbook(id, payload) {
  if (payload.serviceId !== undefined) {
    await assertServiceExists(payload.serviceId);
  }
  const updated = await Runbook.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  })
    .populate('serviceId', 'name environment')
    .lean();

  if (!updated) {
    throw new ApiError(404, 'Runbook not found');
  }
  return updated;
}

export async function deleteRunbook(id) {
  const deleted = await Runbook.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new ApiError(404, 'Runbook not found');
  }
  return { id };
}
