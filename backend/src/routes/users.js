import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authMiddleware, creatorOnly, brandOnly } from '../middleware/auth.js';
import {
  validateRequest,
  updateProfileSchema,
  creatorProfileSchema,
  brandProfileSchema,
} from '../middleware/validation.js';

const router = Router();

// Public discovery routes
router.get('/creators', userController.listCreators);
router.get('/creators/:id', userController.getCreatorProfile);
router.get('/brands', userController.listBrands);
router.get('/brands/:id', userController.getBrandProfile);

// Protected routes
router.use(authMiddleware);

router.get('/profile', userController.getCurrentProfile);
router.put('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.post('/profile/avatar', userController.uploadAvatar);

router.put(
  '/profile/creator',
  creatorOnly,
  validateRequest(creatorProfileSchema),
  userController.updateCreatorProfile
);
router.put(
  '/profile/brand',
  brandOnly,
  validateRequest(brandProfileSchema),
  userController.updateBrandProfile
);

// Dynamic :id placed last so static paths never collide
router.get('/:id', userController.getUserById);

export default router;
