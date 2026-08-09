import { CustomersRepository } from './customers.repository';
import { AppError } from '../../common/errors/AppError';
import { CustomerStatus, CustomerType, Prisma } from '@prisma/client';

export class CustomersService {
  private repository: CustomersRepository;

  constructor() {
    this.repository = new CustomersRepository();
  }

  async createCustomer(data: any, createdById: string) {
    return this.repository.create({
      name: data.name,
      mobile: data.mobile,
      email: data.email || null,
      businessName: data.businessName || null,
      gstNumber: data.gstNumber || null,
      customerType: data.customerType as CustomerType,
      address: data.address || null,
      followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
      createdById,
      status: 'LEAD',
    });
  }

  async getCustomers(page: number, limit: number, search?: string, status?: CustomerStatus) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.CustomerWhereInput = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search } },
        { businessName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.repository.findMany({ skip, take: limit, where }),
      this.repository.count(where),
    ]);

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getCustomerById(id: string) {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new AppError(404, 'Customer not found');
    }
    return customer;
  }

  async updateCustomer(id: string, data: any) {
    await this.getCustomerById(id); // Throws if not found

    const updateData: any = { ...data };
    if (data.followUpDate) {
      updateData.followUpDate = new Date(data.followUpDate);
    } else if (data.followUpDate === '') {
      updateData.followUpDate = null;
    }

    return this.repository.update(id, updateData);
  }

  async addNoteToCustomer(customerId: string, note: string, createdById: string) {
    await this.getCustomerById(customerId); // Throws if not found
    
    return this.repository.addNote({
      customerId,
      note,
      createdById,
    });
  }
}
