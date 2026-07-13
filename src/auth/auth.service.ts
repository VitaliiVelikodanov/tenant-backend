import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { User, UserStatus } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { SessionsRepository } from '../prisma/repositories/sessions.repository';
import { UsersRepository } from '../prisma/repositories/users.repository';
import { SESSION_TTL_MS } from './auth.constants';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';
import { AuthResponseDto } from './responses/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  async register(input: {
    brandId: string;
    email: string;
    password: string;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<AuthResponseDto> {
    const normalizedEmail = this.normalizeEmail(input.email);
    const existingUser = await this.usersRepository.findByBrandAndEmail(
      input.brandId,
      normalizedEmail,
    );

    if (existingUser) {
      throw new ConflictException('User already exists for this brand');
    }

    const passwordHash = this.passwordService.hash(input.password);
    const user = await this.usersRepository.create({
      brandId: input.brandId,
      email: normalizedEmail,
      passwordHash,
    });

    return this.createSessionAndResponse(user, {
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });
  }

  async login(input: {
    brandId: string;
    email: string;
    password: string;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<AuthResponseDto> {
    const normalizedEmail = this.normalizeEmail(input.email);
    const user = await this.usersRepository.findByBrandAndEmail(
      input.brandId,
      normalizedEmail,
    );

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = this.passwordService.verify(
      input.password,
      user.passwordHash,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.createSessionAndResponse(user, {
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });
  }

  private async createSessionAndResponse(
    user: User,
    metadata: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthResponseDto> {
    const sessionId = randomUUID();
    const tokenPair = this.tokenService.createTokenPair({
      userId: user.id,
      brandId: user.brandId,
      sessionId,
    });

    const session = await this.sessionsRepository.create({
      id: sessionId,
      userId: user.id,
      brandId: user.brandId,
      refreshTokenHash: this.passwordService.fingerprint(
        tokenPair.refreshToken,
      ),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress,
    });

    return {
      ...tokenPair,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        brandId: user.brandId,
        email: user.email,
        status: user.status,
      },
    };
  }

  private normalizeEmail(email: string): string {
    const normalized = email.trim().toLowerCase();

    if (!normalized) {
      throw new BadRequestException('Email is required');
    }

    return normalized;
  }
}
