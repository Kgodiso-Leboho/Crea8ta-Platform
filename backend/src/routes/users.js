import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authMiddleware, creatorOnly, brandOnly } from '../middleware/auth.js';
import { validateRequest, updateProfileSchema, creatorProfileSchema, brandProfileSchema } from '../middleware/validation.js';

const router = Router();

// Protected routes - all require authentication
router.use(authMiddleware);

// Current user profile
router.get('/profile', userController.getCurrentProfile);
router.put('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.post('/profile/avatar', userController.uploadAvatar);

// Creator profile
router.put('/profile/creator', creatorOnly, validateRequest(creatorProfileSchema), userController.updateCreatorProfile);

// Brand profile
router.put('/profile/brand', brandOnly, validateRequest(brandProfileSchema), userController.updateBrandProfile);

// Public user endpoints
router.get('/creators', userController.listCreators);
router.get('/brands', userController.listBrands);
router.get('/creators/:id', userController.getCreatorProfile);
router.get('/brands/:id', userController.getBrandProfile);
router.get('/:id', userController.getUserById);

export default router;
