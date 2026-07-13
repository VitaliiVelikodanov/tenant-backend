import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class PayloadValidatorService {
  validate(payload: unknown): asserts payload is Record<string, unknown> {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new BadRequestException('Webhook payload must be an object');
    }

    const normalizedPayload = payload as Record<string, unknown>;

    const eventId = normalizedPayload.eventId;
    const type = normalizedPayload.type;

    if (typeof eventId !== 'string' || eventId.trim().length === 0) {
      throw new BadRequestException('Webhook payload must include eventId');
    }

    if (typeof type !== 'string' || type.trim().length === 0) {
      throw new BadRequestException('Webhook payload must include type');
    }
  }
}
