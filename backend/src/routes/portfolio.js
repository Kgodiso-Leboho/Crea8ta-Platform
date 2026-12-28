import { Router } from 'express';
import * as portfolioController from '../controllers/portfolioController.js';
import { authMiddleware, creatorOnly } from '../middleware/auth.js';

const router = Router();

// Protected creator's own portfolio routes placed BEFORE public /:creatorId
router.get('/my/items', authMiddleware, creatorOnly, portfolioController.getMyPortfolio);
router.post('/', authMiddleware, creatorOnly, portfolioController.addPortfolioItem);
router.put('/:itemId', authMiddleware, creatorOnly, portfolioController.updatePortfolioItem);
router.delete('/:itemId', authMiddleware, creatorOnly, portfolioController.deletePortfolioItem);

// Public creator portfolio lookup
router.get('/:creatorId', portfolioController.getCreatorPortfolio);

export default router;
