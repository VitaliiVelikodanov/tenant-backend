import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { UsersRepository } from './repositories/users.repository';
import { SessionsRepository } from './repositories/sessions.repository';
import { RawEventsRepository } from './repositories/raw-events.repository';
import { IdempotencyKeysRepository } from './repositories/idempotency-keys.repository';

@Module({
  providers: [
    PrismaService,
    UsersRepository,
    SessionsRepository,
    RawEventsRepository,
    IdempotencyKeysRepository,
  ],
  exports: [
    PrismaService,
    UsersRepository,
    SessionsRepository,
    RawEventsRepository,
    IdempotencyKeysRepository,
  ],
})
export class PrismaModule {}
