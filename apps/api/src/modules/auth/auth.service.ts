import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import type { PrismaClient } from '../../../generated/prisma/client';
import { env } from '../../config/env';
import { ConflictError, UnauthorizedError } from '../../shared/errors';

const JWT_SECRET = env.JWT_SECRET;
const JWT_REFRESH_SECRET = env.JWT_REFRESH_SECRET;

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async register(email: string, password: string) {
    const user = await this.findUserByEmail(email);

    if (user) throw new ConflictError('User already exists');

    try {
      const passwordHash = await argon2.hash(password);
      const user = await this.prisma.user.create({
        data: {
          email,
          passwordHash,
        },
      });
      return this.generateToken(user.id);
    } catch {
      throw new Error('Failed to create user');
    }
  }

  async login(email: string, password: string) {
    const user = await this.findUserByEmail(email);
    if (!user) throw new UnauthorizedError('Invalid credentials');
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new UnauthorizedError('Invalid credentials');
    return this.generateToken(user.id);
  }

  async refresh(refreshToken: string) {
    if (!JWT_REFRESH_SECRET) throw new TypeError('JWT_REFRESH_SECRET not defined');

    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (!decoded.sub) throw new UnauthorizedError('Invalid refresh token');
    return this.generateToken(decoded.sub);
  }

  generateToken(userId: string) {
    if (!userId) throw new TypeError('userId not defined');
    if (!JWT_SECRET || !JWT_REFRESH_SECRET)
      throw new TypeError('JWT_SECRET or JWT_REFRESH_SECRET not defined');

    const accessToken = jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ sub: userId }, JWT_REFRESH_SECRET, { expiresIn: '30d' });

    return { accessToken, refreshToken };
  }
}
