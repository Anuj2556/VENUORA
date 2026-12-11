import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRegisterInput, validateLoginInput } from '../validators/authValidator.js';
import { registerUser, loginUser, getCurrentUser } from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const input = validateRegisterInput(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const input = validateLoginInput(req.body);
  const result = await loginUser(input);
  res.status(200).json(result);
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  res.status(200).json({ user });
});
