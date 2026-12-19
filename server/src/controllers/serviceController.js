import { asyncHandler } from '../utils/asyncHandler.js';
import * as serviceService from '../services/serviceService.js';

export const getServices = asyncHandler(async (req, res) => {
  const services = await serviceService.listServices(req.query);
  res.json({ success: true, data: services });
});

export const getService = asyncHandler(async (req, res) => {
  const service = await serviceService.getServiceById(req.params.id);
  res.json({ success: true, data: service });
});

export const postService = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body);
  res.status(201).json({ success: true, data: service });
});

export const patchService = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body);
  res.json({ success: true, data: service });
});

export const removeService = asyncHandler(async (req, res) => {
  const result = await serviceService.deleteService(req.params.id);
  res.json({ success: true, data: result });
});
