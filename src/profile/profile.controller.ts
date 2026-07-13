import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { RequestWithContext } from '../common/types/request-context.type';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Req() request: RequestWithContext) {
    return this.profileService.getMe(
      request.user!.userId,
      request.user!.brandId,
    );
  }
}
