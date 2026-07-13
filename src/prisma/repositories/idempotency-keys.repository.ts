import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { IdempotencyKey, IdempotencyStatus, Prisma } from '@prisma/client';

@Injectable()
export class IdempotencyKeysRepository {
  constructor(private prisma: PrismaService) {}

  async findOrCreate(data: {
    brandId: string;
    scope: string;
    key: string;
  }): Promise<IdempotencyKey> {
    return this.prisma.idempotencyKey.upsert({
      where: {
        brandId_scope_key: {
          brandId: data.brandId,
          scope: data.scope,
          key: data.key,
        },
      },
      update: {},
      create: {
        ...data,
        status: IdempotencyStatus.PROCESSING,
      },
    });
  }

  async findByBrandScopeAndKey(
    brandId: string,
    scope: string,
    key: string,
  ): Promise<IdempotencyKey | null> {
    return this.prisma.idempotencyKey.findUnique({
      where: {
        brandId_scope_key: {
          brandId,
          scope,
          key,
        },
      },
    });
  }

  async updateToCompleted(
    id: string,
    data: {
      rawEventId?: string;
      responseCode?: number;
      responseBody?: Prisma.InputJsonValue;
    },
  ): Promise<IdempotencyKey> {
    const updateData: Prisma.IdempotencyKeyUncheckedUpdateInput = {
      status: IdempotencyStatus.COMPLETED,
      completedAt: new Date(),
      ...(data.rawEventId !== undefined ? { rawEventId: data.rawEventId } : {}),
      ...(data.responseCode !== undefined
        ? { responseCode: data.responseCode }
        : {}),
      ...(data.responseBody !== undefined
        ? { responseBody: data.responseBody }
        : {}),
    };

    return this.prisma.idempotencyKey.update({
      where: { id },
      data: updateData,
    });
  }

  async updateToFailed(
    id: string,
    data: {
      errorCode?: string;
    },
  ): Promise<IdempotencyKey> {
    return this.prisma.idempotencyKey.update({
      where: { id },
      data: {
        status: IdempotencyStatus.FAILED,
        updatedAt: new Date(),
        ...data,
      },
    });
  }

  async findByIdAndBrand(
    id: string,
    brandId: string,
  ): Promise<IdempotencyKey | null> {
    return this.prisma.idempotencyKey.findFirst({
      where: {
        id,
        brandId,
      },
    });
  }
}
