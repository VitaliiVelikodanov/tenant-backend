import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { User, UserStatus } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    brandId: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        ...data,
        status: UserStatus.ACTIVE,
      },
    });
  }

  async findByBrandAndEmail(
    brandId: string,
    email: string,
  ): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        brandId_email: {
          brandId,
          email,
        },
      },
    });
  }

  async findByIdAndBrand(id: string, brandId: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        id,
        brandId,
      },
    });
  }

  async updateStatus(
    id: string,
    brandId: string,
    status: UserStatus,
  ): Promise<User> {
    return this.prisma.user.update({
      where: {
        id,
      },
      data: { status },
    });
  }
}
