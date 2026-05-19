import { Router } from 'express';
import * as portfolioController from '../controllers/portfolioController.js';
import { authMiddleware, creatorOnly } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Get creator's portfolio (public)
router.get('/:creatorId', portfolioController.getCreatorPortfolio);

// Creator's own portfolio routes
router.get('/my/items', creatorOnly, portfolioController.getMyPortfolio);
router.post('/', creatorOnly, portfolioController.addPortfolioItem);
router.put('/:itemId', creatorOnly, portfolioController.updatePortfolioItem);
router.delete('/:itemId', creatorOnly, portfolioController.deletePortfolioItem);

export default router;
