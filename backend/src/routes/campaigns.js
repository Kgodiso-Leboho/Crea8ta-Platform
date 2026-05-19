import { Router } from 'express';
import * as campaignController from '../controllers/campaignController.js';
import { authMiddleware, brandOnly } from '../middleware/auth.js';
import { validateRequest, campaignSchema } from '../middleware/validation.js';

const router = Router();

// Public routes
router.get('/', campaignController.listCampaigns);
router.get('/:id', campaignController.getCampaignDetails);

// Protected routes
router.use(authMiddleware);

// Brand-only routes
router.post('/', brandOnly, validateRequest(campaignSchema), campaignController.createCampaign);
router.put('/:id', brandOnly, validateRequest(campaignSchema), campaignController.updateCampaign);
router.delete('/:id', brandOnly, campaignController.deleteCampaign);
router.post('/:id/publish', brandOnly, campaignController.publishCampaign);
router.post('/:id/close', brandOnly, campaignController.closeCampaign);

// Brand campaigns
router.get('/brand/my-campaigns', brandOnly, campaignController.getBrandCampaigns);

export default router;
