import { Router } from 'express';
import {
  getRunbooks,
  getRunbook,
  postRunbook,
  patchRunbook,
  removeRunbook,
} from '../controllers/runbookController.js';
import { validate } from '../middleware/validate.js';
import { createRunbookSchema, updateRunbookSchema } from '../validators/runbookValidator.js';

const router = Router();

router.get('/', getRunbooks);
router.get('/:id', getRunbook);
router.post('/', validate(createRunbookSchema), postRunbook);
router.patch('/:id', validate(updateRunbookSchema), patchRunbook);
router.delete('/:id', removeRunbook);

export default router;
