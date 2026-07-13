import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma, RawEvent, ProviderType } from '@prisma/client';

@Injectable()
export class RawEventsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    brandId: string;
    providerType: ProviderType;
    provider: string;
    externalEventId: string;
    payload: Prisma.InputJsonValue;
    headers?: Prisma.InputJsonValue;
    correlationId?: string;
  }): Promise<RawEvent> {
    return this.prisma.rawEvent.create({
      data,
    });
  }

  async findByExternalId(
    brandId: string,
    providerType: ProviderType,
    provider: string,
    externalEventId: string,
  ): Promise<RawEvent | null> {
    return this.prisma.rawEvent.findUnique({
      where: {
        brandId_providerType_provider_externalEventId: {
          brandId,
          providerType,
          provider,
          externalEventId,
        },
      },
    });
  }

  async findByIdAndBrand(
    id: string,
    brandId: string,
  ): Promise<RawEvent | null> {
    return this.prisma.rawEvent.findFirst({
      where: {
        id,
        brandId,
      },
    });
  }

  async findByBrand(
    brandId: string,
    limit = 100,
    offset = 0,
  ): Promise<RawEvent[]> {
    return this.prisma.rawEvent.findMany({
      where: {
        brandId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  async findByCorrelationId(correlationId: string): Promise<RawEvent[]> {
    return this.prisma.rawEvent.findMany({
      where: {
        correlationId,
      },
    });
  }
}
