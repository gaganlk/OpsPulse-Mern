import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import incidentRoutes from './incidentRoutes.js';
import runbookRoutes from './runbookRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/services', serviceRoutes);
router.use('/incidents', incidentRoutes);
router.use('/runbooks', runbookRoutes);

export default router;
