import { Router } from 'express';
import * as applicationController from '../controllers/applicationController.js';
import { authMiddleware, creatorOnly, brandOnly } from '../middleware/auth.js';
import {
  validateRequest,
  applicationSchema,
  applicationStatusSchema,
} from '../middleware/validation.js';

const router = Router();

router.use(authMiddleware);

// Creator routes
router.get('/creator/my-applications', creatorOnly, applicationController.getCreatorApplications);
router.post(
  '/creator/:applicationId/withdraw',
  creatorOnly,
  applicationController.withdrawApplication
);
router.post(
  '/:campaignId/apply',
  creatorOnly,
  validateRequest(applicationSchema),
  applicationController.applyToCampaign
);

// Brand routes
router.get('/:campaignId/applications', brandOnly, applicationController.getCampaignApplications);
router.put(
  '/:applicationId/status',
  brandOnly,
  validateRequest(applicationStatusSchema),
  applicationController.updateApplicationStatus
);

// Dynamic detail route placed last
router.get('/:applicationId', applicationController.getApplicationDetails);

export default router;
