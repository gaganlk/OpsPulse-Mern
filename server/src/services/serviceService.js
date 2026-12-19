import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { ApiError } from '../utils/ApiError.js';

export async function listServices({ environment, status, search } = {}) {
  const filter = {};
  if (environment) filter.environment = environment;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { ownerTeam: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  return Service.find(filter).sort({ createdAt: -1 }).lean();
}

export async function getServiceById(id) {
  const service = await Service.findById(id).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }
  return service;
}

export async function createService(payload) {
  return Service.create(payload);
}

export async function updateService(id, payload) {
  const updated = await Service.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new ApiError(404, 'Service not found');
  }
  return updated;
}

export async function deleteService(id) {
  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  const linkedIncidents = await Incident.countDocuments({ serviceId: id });
  if (linkedIncidents > 0) {
    throw new ApiError(
      409,
      `Cannot delete service "${service.name}" because ${linkedIncidents} incident(s) reference it`
    );
  }

  await service.deleteOne();
  return { id };
}
