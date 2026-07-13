import { Injectable } from '@nestjs/common';
import { Prisma, IdempotencyStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  BrandResolverService,
  ProviderType,
} from '../tenancy/brand-resolver.service';
import { ProviderRegistryService } from './providers/provider-registry.service';
import { PayloadValidatorService } from './validators/payload-validator.service';
import { SignatureValidatorService } from './validators/signature-validator.service';
import { WebhookProcessorService } from './webhook-processor.service';

@Injectable()
export class WebhooksService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly providerRegistryService: ProviderRegistryService,
    private readonly signatureValidatorService: SignatureValidatorService,
    private readonly payloadValidatorService: PayloadValidatorService,
    private readonly brandResolverService: BrandResolverService,
    private readonly webhookProcessorService: WebhookProcessorService,
  ) {}

  async ingestWebhook(input: {
    providerType: ProviderType;
    provider: string;
    payload: unknown;
    signature?: string;
    headers?: Record<string, unknown>;
    correlationId?: string;
  }) {
    const provider = input.provider.trim().toLowerCase();
    this.signatureValidatorService.validate({
      providerType: input.providerType,
      provider,
      signature: input.signature,
    });

    this.payloadValidatorService.validate(input.payload);

    const brandId = this.brandResolverService.resolveBrandId(
      input.providerType,
      provider,
    );
    const adapter = this.providerRegistryService.getAdapter(input.providerType);
    const normalizedEvent = adapter.normalize(input.payload);
    const scope = this.buildIdempotencyScope(input.providerType, provider);

    return this.prismaService.$transaction(async (transaction) => {
      const created = await transaction.idempotencyKey.createMany({
        data: [
          {
            brandId,
            scope,
            key: normalizedEvent.externalEventId,
            status: IdempotencyStatus.PROCESSING,
          },
        ],
        skipDuplicates: true,
      });

      if (created.count === 0) {
        const existing = await transaction.idempotencyKey.findUnique({
          where: {
            brandId_scope_key: {
              brandId,
              scope,
              key: normalizedEvent.externalEventId,
            },
          },
        });

        if (this.isResponseBody(existing?.responseBody)) {
          return {
            ...existing.responseBody,
            duplicate: true,
          };
        }

        return this.buildResponse({
          providerType: input.providerType,
          provider,
          brandId,
          externalEventId: normalizedEvent.externalEventId,
          eventType: normalizedEvent.eventType,
          duplicate: true,
        });
      }

      const rawEvent = await transaction.rawEvent.create({
        data: {
          brandId,
          providerType: input.providerType,
          provider,
          externalEventId: normalizedEvent.externalEventId,
          payload: normalizedEvent.payload as Prisma.InputJsonValue,
          headers: input.headers as Prisma.InputJsonValue,
          correlationId: input.correlationId,
        },
      });

      const response = this.buildResponse({
        providerType: input.providerType,
        provider,
        brandId,
        externalEventId: normalizedEvent.externalEventId,
        eventType: normalizedEvent.eventType,
        rawEventId: rawEvent.id,
        duplicate: false,
      });

      await transaction.idempotencyKey.update({
        where: {
          brandId_scope_key: {
            brandId,
            scope,
            key: normalizedEvent.externalEventId,
          },
        },
        data: {
          status: IdempotencyStatus.COMPLETED,
          completedAt: new Date(),
          rawEventId: rawEvent.id,
          responseCode: 201,
          responseBody: response as Prisma.InputJsonValue,
        },
      });

      return response;
    });
  }

  private buildIdempotencyScope(
    providerType: ProviderType,
    provider: string,
  ): string {
    return `webhook:${providerType.toLowerCase()}:${provider}`;
  }

  private buildResponse(input: {
    providerType: ProviderType;
    provider: string;
    brandId: string;
    externalEventId: string;
    eventType: string;
    rawEventId?: string;
    duplicate: boolean;
  }) {
    return {
      accepted: true,
      providerType: input.providerType,
      provider: input.provider,
      brandId: input.brandId,
      externalEventId: input.externalEventId,
      eventType: input.eventType,
      duplicate: input.duplicate,
      ...(input.rawEventId ? { rawEventId: input.rawEventId } : {}),
    };
  }

  private isResponseBody(value: unknown): value is {
    accepted: boolean;
    providerType: ProviderType;
    provider: string;
    brandId: string;
    externalEventId: string;
    eventType: string;
    duplicate?: boolean;
    rawEventId?: string;
  } {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }
}
