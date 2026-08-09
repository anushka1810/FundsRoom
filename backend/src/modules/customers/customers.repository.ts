import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export class CustomersRepository {
  async create(data: Prisma.CustomerUncheckedCreateInput) {
    return prisma.customer.create({ data });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CustomerWhereInput;
  }) {
    const { skip, take, where } = params;
    return prisma.customer.findMany({
      skip,
      take,
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(where?: Prisma.CustomerWhereInput) {
    return prisma.customer.count({ where });
  }

  async findById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        notes: {
          orderBy: { createdAt: 'desc' },
          include: { createdBy: { select: { name: true } } },
        },
      },
    });
  }

  async update(id: string, data: Prisma.CustomerUncheckedUpdateInput) {
    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  async addNote(data: Prisma.CustomerNoteUncheckedCreateInput) {
    return prisma.customerNote.create({ data });
  }
}
