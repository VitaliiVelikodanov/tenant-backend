import { Injectable } from '@nestjs/common';
import { createHmac, randomUUID } from 'node:crypto';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
} from './auth.constants';

export interface AccessTokenClaims {
  sub: string;
  brandId: string;
  sessionId: string;
  iat: number;
  exp: number;
  type: 'access';
}

export interface RefreshTokenClaims {
  sub: string;
  brandId: string;
  sessionId: string;
  iat: number;
  exp: number;
  type: 'refresh';
  jti: string;
}

@Injectable()
export class TokenService {
  private readonly accessSecret =
    process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me';
  private readonly refreshSecret =
    process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me';
  private readonly accessTokenTtlSeconds = Number(
    process.env.JWT_ACCESS_TTL_SECONDS ?? ACCESS_TOKEN_TTL_SECONDS,
  );
  private readonly refreshTokenTtlSeconds = Number(
    process.env.JWT_REFRESH_TTL_SECONDS ?? REFRESH_TOKEN_TTL_SECONDS,
  );

  createTokenPair(payload: {
    userId: string;
    brandId: string;
    sessionId: string;
  }): {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  } {
    const now = Math.floor(Date.now() / 1000);
    const accessTokenClaims: AccessTokenClaims = {
      sub: payload.userId,
      brandId: payload.brandId,
      sessionId: payload.sessionId,
      iat: now,
      exp: now + this.accessTokenTtlSeconds,
      type: 'access',
    };

    const refreshTokenClaims: RefreshTokenClaims = {
      sub: payload.userId,
      brandId: payload.brandId,
      sessionId: payload.sessionId,
      iat: now,
      exp: now + this.refreshTokenTtlSeconds,
      type: 'refresh',
      jti: randomUUID(),
    };

    return {
      accessToken: this.sign(accessTokenClaims, this.accessSecret),
      refreshToken: this.sign(refreshTokenClaims, this.refreshSecret),
      expiresIn: this.accessTokenTtlSeconds,
    };
  }

  verifyAccessToken(token: string): AccessTokenClaims {
    return this.verify<AccessTokenClaims>(token, this.accessSecret, 'access');
  }

  verifyRefreshToken(token: string): RefreshTokenClaims {
    return this.verify<RefreshTokenClaims>(
      token,
      this.refreshSecret,
      'refresh',
    );
  }

  private sign(payload: object, secret: string): string {
    const header = this.base64UrlEncode(
      Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
    );
    const body = this.base64UrlEncode(Buffer.from(JSON.stringify(payload)));
    const unsignedToken = `${header}.${body}`;
    const signature = createHmac('sha256', secret)
      .update(unsignedToken)
      .digest('base64url');

    return `${unsignedToken}.${signature}`;
  }

  private verify<T extends { type: string }>(
    token: string,
    secret: string,
    expectedType: T['type'],
  ): T {
    const [headerPart, payloadPart, signaturePart] = token.split('.');

    if (!headerPart || !payloadPart || !signaturePart) {
      throw new Error('Invalid token format');
    }

    const unsignedToken = `${headerPart}.${payloadPart}`;
    const expectedSignature = createHmac('sha256', secret)
      .update(unsignedToken)
      .digest('base64url');

    if (signaturePart !== expectedSignature) {
      throw new Error('Invalid token signature');
    }

    const payload = JSON.parse(
      Buffer.from(payloadPart, 'base64url').toString('utf8'),
    ) as T & { exp: number; type: string };

    if (payload.type !== expectedType) {
      throw new Error('Invalid token type');
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new Error('Token expired');
    }

    return payload;
  }

  private base64UrlEncode(buffer: Buffer): string {
    return buffer.toString('base64url');
  }
}
