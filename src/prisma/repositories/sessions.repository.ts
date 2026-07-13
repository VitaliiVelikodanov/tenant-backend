import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Session } from '@prisma/client';

@Injectable()
export class SessionsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    id?: string;
    userId: string;
    brandId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<Session> {
    return this.prisma.session.create({
      data,
    });
  }

  async findByIdAndBrand(id: string, brandId: string): Promise<Session | null> {
    return this.prisma.session.findFirst({
      where: {
        id,
        brandId,
      },
    });
  }

  async findByUserIdAndBrand(
    userId: string,
    brandId: string,
  ): Promise<Session[]> {
    return this.prisma.session.findMany({
      where: {
        userId,
        brandId,
      },
    });
  }

  async revokeSession(id: string, brandId: string): Promise<Session> {
    return this.prisma.session.update({
      where: {
        id,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async deleteExpiredSessions(beforeDate: Date): Promise<number> {
    const result = await this.prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: beforeDate,
        },
      },
    });
    return result.count;
  }
}
