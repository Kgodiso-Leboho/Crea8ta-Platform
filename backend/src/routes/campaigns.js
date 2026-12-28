import { Router } from 'express';
import * as campaignController from '../controllers/campaignController.js';
import { authMiddleware, brandOnly } from '../middleware/auth.js';
import { validateRequest, campaignSchema } from '../middleware/validation.js';

const router = Router();

// Static authenticated route placed BEFORE dynamic /:id
router.get('/brand/my-campaigns', authMiddleware, brandOnly, campaignController.getBrandCampaigns);

// Public routes
router.get('/', campaignController.listCampaigns);
router.get('/:id', campaignController.getCampaignDetails);

// Protected brand-only mutations
router.use(authMiddleware);
router.post('/', brandOnly, validateRequest(campaignSchema), campaignController.createCampaign);
router.put('/:id', brandOnly, validateRequest(campaignSchema), campaignController.updateCampaign);
router.delete('/:id', brandOnly, campaignController.deleteCampaign);
router.post('/:id/publish', brandOnly, campaignController.publishCampaign);
router.post('/:id/close', brandOnly, campaignController.closeCampaign);

export default router;
