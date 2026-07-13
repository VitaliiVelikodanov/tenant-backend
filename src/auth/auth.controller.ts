import { Body, Controller, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(
    @Body() body: RegisterDto,
    @Req() request: Request,
  ): Promise<unknown> {
    return this.authService.register({
      ...body,
      userAgent: body.userAgent ?? request.headers['user-agent'],
      ipAddress: body.ipAddress ?? request.ip,
    });
  }

  @Post('login')
  login(@Body() body: LoginDto, @Req() request: Request): Promise<unknown> {
    return this.authService.login({
      ...body,
      userAgent: body.userAgent ?? request.headers['user-agent'],
      ipAddress: body.ipAddress ?? request.ip,
    });
  }
}
