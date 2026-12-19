import { Router } from 'express';
import {
  getIncidents,
  getIncident,
  postIncident,
  patchIncident,
  postTimelineNote,
  removeIncident,
} from '../controllers/incidentController.js';
import { validate } from '../middleware/validate.js';
import {
  createIncidentSchema,
  updateIncidentSchema,
  addTimelineNoteSchema,
} from '../validators/incidentValidator.js';

const router = Router();

router.get('/', getIncidents);
router.get('/:id', getIncident);
router.post('/', validate(createIncidentSchema), postIncident);
router.patch('/:id', validate(updateIncidentSchema), patchIncident);
router.post('/:id/timeline', validate(addTimelineNoteSchema), postTimelineNote);
router.delete('/:id', removeIncident);

export default router;
