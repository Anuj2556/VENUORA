import { Router } from 'express';
import {
  create,
  list,
  getOne,
  update,
  remove,
  addSeats,
} from '../controllers/eventController.js';
import { book } from '../controllers/bookingController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.get('/', list);
router.get('/:id', getOne);
router.post('/:id/book', authMiddleware, book);

router.post('/', authMiddleware, adminMiddleware, create);
router.put('/:id', authMiddleware, adminMiddleware, update);
router.delete('/:id', authMiddleware, adminMiddleware, remove);
router.post('/:id/add-seats', authMiddleware, adminMiddleware, addSeats);

export default router;
