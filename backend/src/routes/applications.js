import { Router } from 'express';
import * as applicationController from '../controllers/applicationController.js';
import { authMiddleware, creatorOnly, brandOnly } from '../middleware/auth.js';
import { validateRequest, applicationSchema } from '../middleware/validation.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Creator routes
router.post('/:campaignId/apply', creatorOnly, validateRequest(applicationSchema), applicationController.applyToCampaign);
router.get('/creator/my-applications', creatorOnly, applicationController.getCreatorApplications);
router.post('/creator/:applicationId/withdraw', creatorOnly, applicationController.withdrawApplication);

// Brand routes
router.get('/:campaignId/applications', brandOnly, applicationController.getCampaignApplications);
router.put('/:applicationId/status', brandOnly, applicationController.updateApplicationStatus);

// Common routes
router.get('/:applicationId', applicationController.getApplicationDetails);

export default router;
