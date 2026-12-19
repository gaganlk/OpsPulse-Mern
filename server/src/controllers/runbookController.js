import { asyncHandler } from '../utils/asyncHandler.js';
import * as runbookService from '../services/runbookService.js';

export const getRunbooks = asyncHandler(async (req, res) => {
  const runbooks = await runbookService.listRunbooks(req.query);
  res.json({ success: true, data: runbooks });
});

export const getRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.getRunbookById(req.params.id);
  res.json({ success: true, data: runbook });
});

export const postRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.createRunbook(req.body);
  res.status(201).json({ success: true, data: runbook });
});

export const patchRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.updateRunbook(req.params.id, req.body);
  res.json({ success: true, data: runbook });
});

export const removeRunbook = asyncHandler(async (req, res) => {
  const result = await runbookService.deleteRunbook(req.params.id);
  res.json({ success: true, data: result });
});
