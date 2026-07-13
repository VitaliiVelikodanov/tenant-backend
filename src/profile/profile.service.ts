import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from '../prisma/repositories/users.repository';
import { ProfileMeResponse } from './responses/profile-me.response';

@Injectable()
export class ProfileService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async getMe(userId: string, brandId: string): Promise<ProfileMeResponse> {
    const user = await this.usersRepository.findByIdAndBrand(userId, brandId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      brandId: user.brandId,
      email: user.email,
      status: user.status,
    };
  }
}
