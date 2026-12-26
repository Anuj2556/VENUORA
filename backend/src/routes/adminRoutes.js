import { Router } from 'express';
import {
  getAdminBookings,
  getAdminUsers,
  getAnalytics,
} from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);
router.get('/bookings', getAdminBookings);
router.get('/users', getAdminUsers);
router.get('/analytics', getAnalytics);

export default router;
