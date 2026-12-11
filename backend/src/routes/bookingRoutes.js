import { Router } from 'express';
import { listMyBookings, cancel } from '../controllers/bookingController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me', authMiddleware, listMyBookings);
router.post('/:id/cancel', authMiddleware, cancel);

export default router;
