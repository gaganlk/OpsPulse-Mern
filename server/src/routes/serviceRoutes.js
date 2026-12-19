import { Router } from 'express';
import {
  getServices,
  getService,
  postService,
  patchService,
  removeService,
} from '../controllers/serviceController.js';
import { validate } from '../middleware/validate.js';
import { createServiceSchema, updateServiceSchema } from '../validators/serviceValidator.js';

const router = Router();

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', validate(createServiceSchema), postService);
router.patch('/:id', validate(updateServiceSchema), patchService);
router.delete('/:id', removeService);

export default router;
