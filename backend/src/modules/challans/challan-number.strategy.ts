import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ChallanNumberGenerator {
  async generate(): Promise<string> {
    const year = new Date().getFullYear();
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31, 23, 59, 59);

    const count = await prisma.challan.count({
      where: {
        createdAt: {
          gte: startOfYear,
          lte: endOfYear
        }
      }
    });

    const sequentialNumber = (count + 1).toString().padStart(4, '0');
    return `CH-${year}-${sequentialNumber}`;
  }
}
