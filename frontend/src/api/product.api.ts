import axiosClient from './axiosClient';
import type { 
  Product, 
  PaginatedProductResponse, 
  ProductFormData, 
  StockMovement,
  StockMovementFormData
} from '../types/product';

export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  lowStockOnly?: boolean;
}

export const getProducts = async (params: GetProductsParams) => {
  const response = await axiosClient.get<{ success: boolean; data: PaginatedProductResponse }>('/products', {
    params,
  });
  return response.data;
};

export const getProductById = async (id: string) => {
  const response = await axiosClient.get<{ success: boolean; data: Product }>(`/products/${id}`);
  return response.data;
};

export const createProduct = async (data: ProductFormData) => {
  const response = await axiosClient.post<{ success: boolean; data: Product }>('/products', data);
  return response.data;
};

export const updateProduct = async (id: string, data: Partial<ProductFormData>) => {
  const response = await axiosClient.put<{ success: boolean; data: Product }>(`/products/${id}`, data);
  return response.data;
};

export const logStockMovement = async (id: string, data: StockMovementFormData) => {
  const response = await axiosClient.post<{ success: boolean; data: StockMovement }>(`/products/${id}/stock-movement`, data);
  return response.data;
};

export const getProductMovements = async (id: string, params?: { page?: number; limit?: number }) => {
  const response = await axiosClient.get<{ success: boolean; data: { data: StockMovement[]; total: number; page: number; totalPages: number } }>(`/products/${id}/stock-movements`, { params });
  return response.data;
};
