import axiosClient from './axiosClient';
import type { 
  Customer, 
  PaginatedResponse, 
  CustomerFormData, 
  CustomerNote 
} from '../types/customer';

export interface GetCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export const getCustomers = async (params: GetCustomersParams) => {
  const response = await axiosClient.get<{ success: boolean; data: PaginatedResponse<Customer> }>('/customers', {
    params,
  });
  return response.data;
};

export const getCustomerById = async (id: string) => {
  const response = await axiosClient.get<{ success: boolean; data: Customer }>(`/customers/${id}`);
  return response.data;
};

export const createCustomer = async (data: CustomerFormData) => {
  const response = await axiosClient.post<{ success: boolean; data: Customer }>('/customers', data);
  return response.data;
};

export const updateCustomer = async (id: string, data: Partial<CustomerFormData>) => {
  const response = await axiosClient.put<{ success: boolean; data: Customer }>(`/customers/${id}`, data);
  return response.data;
};

export const addCustomerNote = async (id: string, note: string) => {
  const response = await axiosClient.post<{ success: boolean; data: CustomerNote }>(`/customers/${id}/notes`, { note });
  return response.data;
};
