import { PrismaClient, Prisma, ChallanStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class ChallansRepository {
  async create(data: Prisma.ChallanUncheckedCreateInput, items: Prisma.ChallanItemUncheckedCreateWithoutChallanInput[]) {
    return prisma.challan.create({
      data: {
        ...data,
        items: {
          create: items
        }
      },
      include: { items: true }
    });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ChallanWhereInput;
  }) {
    const { skip, take, where } = params;
    return prisma.challan.findMany({
      skip,
      take,
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, mobile: true } }
      }
    });
  }

  async count(where?: Prisma.ChallanWhereInput) {
    return prisma.challan.count({ where });
  }

  async findById(id: string) {
    return prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
        createdBy: { select: { name: true } }
      }
    });
  }

  async confirmChallan(challanId: string, userId: string, challanNumber: string) {
    return prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({
        where: { id: challanId },
        include: { items: true }
      });

      if (!challan) throw new Error('Challan not found');
      if (challan.status !== 'DRAFT') throw new Error('Only draft challans can be confirmed');

      for (const item of challan.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new Error(`Product ${item.productId} not found`);
        if (product.currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}: available ${product.currentStock}, requested ${item.quantity}`);
        }
      }

      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { decrement: item.quantity } }
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            movementType: 'OUT',
            reason: `Challan ${challanNumber} confirmed`,
            createdById: userId
          }
        });
      }

      return tx.challan.update({
        where: { id: challanId },
        data: { status: 'CONFIRMED' },
        include: { items: true, customer: true }
      });
    }, {
      maxWait: 10000,
      timeout: 10000
    });
  }

  async cancelChallan(challanId: string, userId: string, challanNumber: string) {
    return prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({
        where: { id: challanId },
        include: { items: true }
      });

      if (!challan) throw new Error('Challan not found');
      if (challan.status === 'CANCELLED') throw new Error('Challan is already cancelled');

      if (challan.status === 'CONFIRMED') {
        for (const item of challan.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { increment: item.quantity } }
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantity: item.quantity,
              movementType: 'IN',
              reason: `Challan ${challanNumber} cancelled`,
              createdById: userId
            }
          });
        }
      }

      return tx.challan.update({
        where: { id: challanId },
        data: { status: 'CANCELLED' },
        include: { items: true, customer: true }
      });
    }, {
      maxWait: 10000,
      timeout: 10000
    });
  }
}
