import { validateRegisterInput, validateLoginInput } from '../validators/authValidator.js';
import { registerUser, loginUser, getCurrentUser } from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const input = validateRegisterInput(req.body);
    const result = await registerUser(input);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const input = validateLoginInput(req.body);
    const result = await loginUser(input);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}
