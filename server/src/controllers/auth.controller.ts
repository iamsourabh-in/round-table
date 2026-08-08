import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { UserModel } from '../models/user.model';

export const register = async (req: Request, res: Response) => {
  try {
    const { displayName, email, password } = req.body;
    if (!displayName || !email || !password) {
      return res.status(400).json({ error: 'displayName, email, and password are required' });
    }
    const result = await authService.registerUser(displayName, email, password);
    return res.status(201).json({
      user: { id: result.user._id, displayName: result.user.displayName, email: result.user.email, role: result.user.role },
      token: result.token
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const result = await authService.loginUser(email, password);
    return res.json({
      user: { id: result.user._id, displayName: result.user.displayName, email: result.user.email, role: result.user.role },
      token: result.token
    });
  } catch (err: any) {
    return res.status(401).json({ error: err.message });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await UserModel.findById(req.user?.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
