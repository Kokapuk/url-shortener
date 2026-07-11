import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RefreshDto, SignInDto, SignUpDto } from './auth.dtos';
import { JwtPayload } from './auth.types';

const SALT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signUp({ username, password }: SignUpDto) {
    const existing = await this.prisma.user.findUnique({ where: { username } });
    if (existing) {
      throw new ConflictException('Username is already taken');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { username, passwordHash },
    });

    const payload: JwtPayload = { sub: user.id };
    const { accessToken, refreshToken } = await this.generateTokens(payload);
    await this.saveRefreshToken(user.id, refreshToken);

    return {
      user: { id: user.id, username: user.username },
      accessToken,
      refreshToken,
    };
  }

  async signIn({ username, password }: SignInDto) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user) {
      throw new UnauthorizedException();
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordCorrect) {
      throw new UnauthorizedException();
    }

    const payload: JwtPayload = { sub: user.id };
    const { accessToken, refreshToken } = await this.generateTokens(payload);
    await this.saveRefreshToken(user.id, refreshToken);

    return {
      user: { id: user.id, username: user.username },
      accessToken,
      refreshToken,
    };
  }

  async refresh({ refreshToken }: RefreshDto) {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshToken,
        { secret: process.env.JWT_REFRESH_SECRET },
      );

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });
      if (!user || !user.refreshTokenHash) {
        throw new UnauthorizedException();
      }

      const tokenDigest = this.compressToken(refreshToken);
      const isRefreshTokenValid = await bcrypt.compare(
        tokenDigest,
        user.refreshTokenHash,
      );
      if (!isRefreshTokenValid) {
        throw new UnauthorizedException();
      }

      const tokens = await this.generateTokens({ sub: user.id });
      await this.saveRefreshToken(user.id, tokens.refreshToken);

      return tokens;
    } catch {
      throw new UnauthorizedException();
    }
  }

  signOut(userId: string) {
    return this.saveRefreshToken(userId, null);
  }

  async getSelf(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { telegramAccount: true },
    });

    if (!user) {
      throw new InternalServerErrorException();
    }

    const {
      passwordHash: _passwordHash,
      refreshTokenHash: _refreshTokenHash,
      ...userNoSecret
    } = user;

    return userNoSecret;
  }

  private async generateTokens(payload: JwtPayload) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private compressToken(refreshToken: string): string {
    return createHash('sha256').update(refreshToken).digest('hex');
  }

  private async saveRefreshToken(userId: string, refreshToken: string | null) {
    const refreshTokenHash = refreshToken
      ? await bcrypt.hash(this.compressToken(refreshToken), SALT_ROUNDS)
      : null;

    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash },
    });
  }
}
