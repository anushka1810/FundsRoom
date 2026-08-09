import type { Customer } from './customer';

export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface ChallanItem {
  id: string;
  challanId: string;
  productId: string;
  productNameSnapshot: string;
  productSkuSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  totalQuantity: number;
  status: ChallanStatus;
  createdAt: string;
  updatedAt: string;
  customer?: Customer; // GET /challans might return this
  items?: ChallanItem[]; // GET /challans/:id will return this
}

export interface PaginatedChallanResponse {
  data: Challan[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ChallanFormData {
  customerId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}
