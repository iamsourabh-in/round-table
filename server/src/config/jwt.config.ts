import dotenv from 'dotenv';
dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'roundtable-fallback-secret-key-999';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
export const SALT_ROUNDS = 12;
