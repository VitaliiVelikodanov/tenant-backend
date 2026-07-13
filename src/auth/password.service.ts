import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PasswordService {
  hash(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = scryptSync(password, salt, 64) as Buffer;
    return `${salt}.${derivedKey.toString('hex')}`;
  }

  verify(password: string, hashedPassword: string): boolean {
    const [salt, hash] = hashedPassword.split('.');

    if (!salt || !hash) {
      return false;
    }

    const derivedKey = scryptSync(password, salt, 64) as Buffer;
    const expectedKey = Buffer.from(hash, 'hex');

    if (derivedKey.length !== expectedKey.length) {
      return false;
    }

    return timingSafeEqual(derivedKey, expectedKey);
  }

  fingerprint(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
