import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from '../../auth/token.service';
import { RequestWithContext } from '../types/request-context.type';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    const authorizationHeader = request.header('authorization');

    if (!authorizationHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing access token');
    }

    const token = authorizationHeader.slice('Bearer '.length).trim();

    try {
      const claims = this.tokenService.verifyAccessToken(token);
      request.user = {
        userId: claims.sub,
        brandId: claims.brandId,
        sessionId: claims.sessionId,
      };
      request.brandId = claims.brandId;
      request.requestContext = {
        ...(request.requestContext ?? {}),
        requestId: request.requestId ?? request.requestContext?.requestId ?? '',
        brandId: claims.brandId,
        user: request.user,
      };

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
