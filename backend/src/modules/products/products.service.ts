import { ProductsRepository } from './products.repository';
import { AppError } from '../../common/errors/AppError';

export class ProductsService {
  private repository: ProductsRepository;

  constructor() {
    this.repository = new ProductsRepository();
  }

  async createProduct(data: any) {
    const existingProduct = await this.repository.findBySku(data.sku);
    if (existingProduct) {
      throw new AppError(409, 'A product with this SKU already exists');
    }

    return this.repository.create({
      name: data.name,
      sku: data.sku,
      category: data.category || null,
      unitPrice: data.unitPrice,
      minStockAlert: data.minStockAlert || 0,
      warehouseLocation: data.warehouseLocation || null,
      currentStock: 0,
    });
  }

  async getProducts(page: number, limit: number, search?: string, lowStockOnly?: boolean) {
    const skip = (page - 1) * limit;
    
    const { data, total } = await this.repository.getProducts({
      skip,
      take: limit,
      search,
      lowStockOnly,
    });

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getProductById(id: string) {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    return product;
  }

  async updateProduct(id: string, data: any) {
    await this.getProductById(id); // Throws if not found

    const updateData: any = {
      name: data.name,
      category: data.category,
      unitPrice: data.unitPrice,
      minStockAlert: data.minStockAlert,
      warehouseLocation: data.warehouseLocation,
    };
    
    // Clean up undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    return this.repository.update(id, updateData);
  }

  async createStockMovement(productId: string, quantity: number, movementType: 'IN' | 'OUT', reason: string, createdById: string) {
    try {
      return await this.repository.createStockMovementWithTransaction(productId, quantity, movementType, reason, createdById);
    } catch (error: any) {
      if (error.message.includes('Insufficient stock')) {
        throw new AppError(400, error.message);
      }
      if (error.message === 'Product not found') {
        throw new AppError(404, error.message);
      }
      throw error;
    }
  }

  async getStockMovements(productId: string, page: number, limit: number) {
    await this.getProductById(productId); // Throws if not found

    const skip = (page - 1) * limit;
    const { data, total } = await this.repository.getStockMovements(productId, skip, limit);

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
