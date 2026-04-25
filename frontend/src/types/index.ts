export type Role = 'USER' | 'ADMIN';

export interface Product {
  id: number;
  name: string;
  sku: string;
  stock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  username: string;
  role: Role;
  createdAt: string;
}

export interface PagedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: Role;
  expiresIn: number;
}

export interface ErrorResponse {
  message: string;
  code: string;
  field?: string;
}

export interface ProductFormData {
  name: string;
  sku: string;
  stock: number;
  active: boolean;
}
