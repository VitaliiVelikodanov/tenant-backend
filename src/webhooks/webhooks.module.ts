import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { TenancyModule } from '../tenancy/tenancy.module';
import { GspProviderAdapter } from './gsp/gsp.provider.adapter';
import { ProviderRegistryService } from './providers/provider-registry.service';
import { PspProviderAdapter } from './psp/psp.provider.adapter';
import { PayloadValidatorService } from './validators/payload-validator.service';
import { SignatureValidatorService } from './validators/signature-validator.service';
import { WebhookProcessorService } from './webhook-processor.service';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';

@Module({
  imports: [TenancyModule, PrismaModule],
  controllers: [WebhooksController],
  providers: [
    WebhooksService,
    WebhookProcessorService,
    ProviderRegistryService,
    SignatureValidatorService,
    PayloadValidatorService,
    PspProviderAdapter,
    GspProviderAdapter,
  ],
})
export class WebhooksModule {}
