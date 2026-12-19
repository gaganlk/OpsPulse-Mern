import { asyncHandler } from '../utils/asyncHandler.js';
import * as incidentService from '../services/incidentService.js';

export const getIncidents = asyncHandler(async (req, res) => {
  const incidents = await incidentService.listIncidents(req.query);
  res.json({ success: true, data: incidents });
});

export const getIncident = asyncHandler(async (req, res) => {
  const incident = await incidentService.getIncidentById(req.params.id);
  res.json({ success: true, data: incident });
});

export const postIncident = asyncHandler(async (req, res) => {
  const incident = await incidentService.createIncident(req.body);
  res.status(201).json({ success: true, data: incident });
});

export const patchIncident = asyncHandler(async (req, res) => {
  const incident = await incidentService.updateIncident(req.params.id, req.body);
  res.json({ success: true, data: incident });
});

export const postTimelineNote = asyncHandler(async (req, res) => {
  const incident = await incidentService.addTimelineNote(req.params.id, req.body);
  res.status(201).json({ success: true, data: incident });
});

export const removeIncident = asyncHandler(async (req, res) => {
  const result = await incidentService.deleteIncident(req.params.id);
  res.json({ success: true, data: result });
});
