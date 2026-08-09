export interface Product {
  id: string;
  name: string;
  sku: string;
  category?: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  warehouseLocation?: string;
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  productId: string;
  quantity: number;
  movementType: MovementType;
  reason: string;
  createdAt: string;
}

export interface PaginatedProductResponse {
  data: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ProductFormData {
  name: string;
  sku: string;
  category?: string;
  unitPrice: number;
  minStockAlert?: number;
  warehouseLocation?: string;
}

export interface StockMovementFormData {
  quantity: number;
  movementType: MovementType;
  reason: string;
}
