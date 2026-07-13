import { createHmac } from 'node:crypto';
import { TokenService } from './token.service';

const ACCESS_SECRET = 'dev-access-secret-change-me';

function signToken(payload: Record<string, unknown>, secret: string): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
  ).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const unsignedToken = `${header}.${body}`;
  const signature = createHmac('sha256', secret)
    .update(unsignedToken)
    .digest('base64url');

  return `${unsignedToken}.${signature}`;
}

describe('TokenService', () => {
  it('creates and verifies access tokens', () => {
    const tokenService = new TokenService();

    const tokenPair = tokenService.createTokenPair({
      userId: 'user-1',
      brandId: '11111111-1111-1111-1111-111111111111',
      sessionId: 'session-1',
    });

    expect(tokenService.verifyAccessToken(tokenPair.accessToken)).toMatchObject(
      {
        sub: 'user-1',
        brandId: '11111111-1111-1111-1111-111111111111',
        sessionId: 'session-1',
        type: 'access',
      },
    );
  });

  it('rejects malformed access tokens', () => {
    const tokenService = new TokenService();

    expect(() => tokenService.verifyAccessToken('not-a-token')).toThrow(
      'Invalid token format',
    );
  });

  it('rejects expired access tokens', () => {
    const tokenService = new TokenService();
    const expiredToken = signToken(
      {
        sub: 'user-1',
        brandId: '11111111-1111-1111-1111-111111111111',
        sessionId: 'session-1',
        iat: 1,
        exp: 1,
        type: 'access',
      },
      ACCESS_SECRET,
    );

    expect(() => tokenService.verifyAccessToken(expiredToken)).toThrow(
      'Token expired',
    );
  });

  it('rejects tampered access tokens', () => {
    const tokenService = new TokenService();
    const tamperedToken = signToken(
      {
        sub: 'user-1',
        brandId: '11111111-1111-1111-1111-111111111111',
        sessionId: 'session-1',
        iat: 1,
        exp: Math.floor(Date.now() / 1000) + 60,
        type: 'access',
      },
      'wrong-secret',
    );

    expect(() => tokenService.verifyAccessToken(tamperedToken)).toThrow(
      'Invalid token signature',
    );
  });
});
