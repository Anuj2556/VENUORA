import { Router } from 'express';
import { listSavedEvents, saveEvent, unsaveEvent } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/me/saved-events', listSavedEvents);
router.post('/me/saved-events/:eventId', saveEvent);
router.delete('/me/saved-events/:eventId', unsaveEvent);

export default router;
