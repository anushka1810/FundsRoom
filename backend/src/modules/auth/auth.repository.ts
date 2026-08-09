import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AuthRepository {
  async findUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }
}
