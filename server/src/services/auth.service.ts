import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { UserModel, IUser } from '../models/user.model';
import { JWT_SECRET, JWT_EXPIRES_IN, SALT_ROUNDS } from '../config/jwt.config';

export class AuthService {
  public async registerUser(displayName: string, email: string, password: string): Promise<{ user: IUser; token: string }> {
    const existing = await UserModel.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new Error('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await UserModel.create({
      displayName,
      email: email.toLowerCase(),
      passwordHash,
      role: 'user'
    });

    const token = this.generateToken(user);
    return { user, token };
  }

  public async loginUser(email: string, password: string): Promise<{ user: IUser; token: string }> {
    const user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(user);
    return { user, token };
  }

  public generateToken(user: IUser): string {
    return jwt.sign(
      { sub: user._id.toString(), email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN as any }
    );
  }
}

export const authService = new AuthService();
