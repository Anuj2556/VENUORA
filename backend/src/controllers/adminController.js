import { asyncHandler } from '../utils/asyncHandler.js';
import {
  listAllBookings,
  listAllUsers,
  getAdminAnalytics,
} from '../services/adminService.js';

export const getAdminBookings = asyncHandler(async (req, res) => {
  const bookings = await listAllBookings({
    search: req.query.search,
    status: req.query.status,
  });
  res.status(200).json({ bookings });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const users = await listAllUsers({
    search: req.query.search,
    role: req.query.role,
  });
  res.status(200).json({ users });
});

export const getAnalytics = asyncHandler(async (_req, res) => {
  const analytics = await getAdminAnalytics();
  res.status(200).json({ analytics });
});
