import axiosClient from './axiosClient';
import type { 
  Challan, 
  PaginatedChallanResponse, 
  ChallanFormData 
} from '../types/challan';

export interface GetChallansParams {
  page?: number;
  limit?: number;
  status?: string;
  customerId?: string;
}

export const getChallans = async (params: GetChallansParams) => {
  const response = await axiosClient.get<{ success: boolean; data: PaginatedChallanResponse }>('/challans', {
    params,
  });
  return response.data;
};

export const getChallanById = async (id: string) => {
  const response = await axiosClient.get<{ success: boolean; data: Challan }>(`/challans/${id}`);
  return response.data;
};

export const createChallan = async (data: ChallanFormData) => {
  const response = await axiosClient.post<{ success: boolean; data: Challan }>('/challans', data);
  return response.data;
};

export const confirmChallan = async (id: string) => {
  const response = await axiosClient.patch<{ success: boolean; data: Challan }>(`/challans/${id}/confirm`);
  return response.data;
};

export const cancelChallan = async (id: string) => {
  const response = await axiosClient.patch<{ success: boolean; data: Challan }>(`/challans/${id}/cancel`);
  return response.data;
};
