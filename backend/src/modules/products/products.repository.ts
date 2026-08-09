import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export class ProductsRepository {
  async create(data: Prisma.ProductUncheckedCreateInput) {
    return prisma.product.create({ data });
  }

  async findBySku(sku: string) {
    return prisma.product.findUnique({ where: { sku } });
  }

  async findById(id: string) {
    return prisma.product.findUnique({ where: { id } });
  }

  async getProducts(params: {
    skip: number;
    take: number;
    search?: string;
    lowStockOnly?: boolean;
  }) {
    const { skip, take, search, lowStockOnly } = params;
    
    let lowStockIds: string[] | undefined;

    if (lowStockOnly) {
      const rows = await prisma.$queryRaw<{id: string}[]>`SELECT id FROM products WHERE "currentStock" < "minStockAlert"`;
      lowStockIds = rows.map((r) => r.id);
    }

    const where: Prisma.ProductWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (lowStockIds) {
      where.id = { in: lowStockIds };
    }

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        skip,
        take,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return { data, total };
  }

  async update(id: string, data: Prisma.ProductUncheckedUpdateInput) {
    return prisma.product.update({
      where: { id },
      data,
    });
  }

  async getStockMovements(productId: string, skip: number, take: number) {
    const [data, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where: { productId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { createdBy: { select: { name: true } } },
      }),
      prisma.stockMovement.count({ where: { productId } }),
    ]);
    return { data, total };
  }

  async createStockMovementWithTransaction(productId: string, quantity: number, movementType: 'IN' | 'OUT', reason: string, createdById: string) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new Error('Product not found');
      }

      if (movementType === 'OUT' && product.currentStock < quantity) {
        throw new Error(`Insufficient stock: available ${product.currentStock}, requested ${quantity}`);
      }

      const stockAdjustment = movementType === 'IN' ? quantity : -quantity;

      await tx.product.update({
        where: { id: productId },
        data: { currentStock: { increment: stockAdjustment } },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId,
          quantity,
          movementType,
          reason,
          createdById,
        },
      });

      const updatedProduct = await tx.product.findUnique({ where: { id: productId } });

      return { movement, updatedProduct };
    }, {
      maxWait: 10000,
      timeout: 10000,
    });
  }
}
