import { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.config';

export interface AuthenticatedSocket extends Socket {
  data: {
    user: {
      id: string;
      email: string;
      role: string;
    };
  };
}

export const socketAuthMiddleware = (socket: Socket, next: (err?: Error) => void) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');

  if (!token) {
    return next(new Error('Authentication error: JWT Token missing in handshake'));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; email: string; role: string };
    (socket as AuthenticatedSocket).data = {
      user: { id: decoded.sub, email: decoded.email, role: decoded.role }
    };
    next();
  } catch (err) {
    next(new Error('Authentication error: Invalid or expired token'));
  }
};
