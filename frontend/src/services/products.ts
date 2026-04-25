import api from './api';
import { PagedResponse, Product, ProductFormData } from '@/types';

export interface ProductFilters {
  search?: string;
  active?: boolean | null;
}

export const productService = {
  async list(page = 1, pageSize = 10, filters?: ProductFilters): Promise<PagedResponse<Product>> {
    const params: Record<string, unknown> = { page, pageSize };
    if (filters?.search) params.search = filters.search;
    if (filters?.active !== undefined && filters.active !== null) params.active = filters.active;
    const { data } = await api.get<PagedResponse<Product>>('/products', { params });
    return data;
  },

  async getById(id: string): Promise<Product> {
    const { data } = await api.get<Product>(`/products/${id}`);
    return data;
  },

  async create(payload: ProductFormData): Promise<Product> {
    const { data } = await api.post<Product>('/products', payload);
    return data;
  },

  async update(id: string, payload: ProductFormData): Promise<Product> {
    const { data } = await api.put<Product>(`/products/${id}`, payload);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },
};
