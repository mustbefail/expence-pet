import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import type { UserRepository } from '@/modules/user/user.repository';
import { UnauthorizedError } from '@/shared/errors';

const JWT_SECRET = env.JWT_SECRET;
const JWT_REFRESH_SECRET = env.JWT_REFRESH_SECRET;

export class AuthService {
  constructor(private userRepository: UserRepository) {}

  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmailForAuth(email);
    if (!user) throw new UnauthorizedError('Invalid credentials');
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new UnauthorizedError('Invalid credentials');
    return this.generateToken(user.id);
  }

  async refresh(refreshToken: string) {
    //TODO: implement server-side token revocation
    if (!JWT_REFRESH_SECRET) throw new TypeError('JWT_REFRESH_SECRET not defined');

    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET, {
        algorithms: ['HS256'],
      }) as jwt.JwtPayload;
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (!decoded.sub) throw new UnauthorizedError('Invalid refresh token');
    return this.generateToken(decoded.sub);
  }

  generateToken(userId: string) {
    const accessToken = jwt.sign({ sub: userId }, JWT_SECRET, {
      expiresIn: '15m',
      algorithm: 'HS256',
    });
    const refreshToken = jwt.sign({ sub: userId }, JWT_REFRESH_SECRET, {
      expiresIn: '30d',
      algorithm: 'HS256',
    });

    return { accessToken, refreshToken };
  }
}
