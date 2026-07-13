import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersRepository } from '../prisma/repositories/users.repository';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ProfileController],
  providers: [ProfileService, UsersRepository, JwtAuthGuard],
})
export class ProfileModule {}
