import { ChallansRepository } from './challans.repository';
import { ChallanNumberGenerator } from './challan-number.strategy';
import { AppError } from '../../common/errors/AppError';
import { PrismaClient, Prisma, ChallanStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class ChallansService {
  private repository: ChallansRepository;
  private numberGenerator: ChallanNumberGenerator;

  constructor() {
    this.repository = new ChallansRepository();
    this.numberGenerator = new ChallanNumberGenerator();
  }

  async createChallan(data: any, createdById: string) {
    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) {
      throw new AppError(404, 'Customer not found');
    }

    const itemsData = [];
    let totalQuantity = 0;

    for (const item of data.items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        throw new AppError(404, `Product ${item.productId} not found`);
      }
      
      itemsData.push({
        productId: product.id,
        productNameSnapshot: product.name,
        productSkuSnapshot: product.sku,
        unitPriceSnapshot: product.unitPrice,
        quantity: item.quantity
      });
      totalQuantity += item.quantity;
    }

    const challanNumber = await this.numberGenerator.generate();

    return this.repository.create({
      challanNumber,
      customerId: data.customerId,
      totalQuantity,
      status: 'DRAFT',
      createdById
    }, itemsData);
  }

  async getChallans(page: number, limit: number, status?: ChallanStatus, customerId?: string) {
    const skip = (page - 1) * limit;
    const where: Prisma.ChallanWhereInput = {};
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;

    const [data, total] = await Promise.all([
      this.repository.findMany({ skip, take: limit, where }),
      this.repository.count(where)
    ]);

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getChallanById(id: string) {
    const challan = await this.repository.findById(id);
    if (!challan) {
      throw new AppError(404, 'Challan not found');
    }
    return challan;
  }

  async confirmChallan(id: string, userId: string) {
    const challan = await this.getChallanById(id);
    try {
      return await this.repository.confirmChallan(id, userId, challan.challanNumber);
    } catch (error: any) {
      if (error.message === 'Only draft challans can be confirmed' || error.message.startsWith('Insufficient stock')) {
        throw new AppError(409, error.message);
      }
      throw error;
    }
  }

  async cancelChallan(id: string, userId: string) {
    const challan = await this.getChallanById(id);
    try {
      return await this.repository.cancelChallan(id, userId, challan.challanNumber);
    } catch (error: any) {
      if (error.message === 'Challan is already cancelled') {
        throw new AppError(409, error.message);
      }
      throw error;
    }
  }
}
