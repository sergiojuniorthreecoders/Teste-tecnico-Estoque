'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Product, PagedResponse } from '@/types';
import { productService } from '@/services/products';

interface UseProductsReturn {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  search: string;
  activeFilter: boolean | undefined;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setActiveFilter: (active: boolean | undefined) => void;
  refresh: () => void;
  deleteProduct: (id: number) => Promise<void>;
}

export function useProducts(initialPageSize = 10): UseProductsReturn {
  const [data, setData] = useState<PagedResponse<Product> | null>(null);
  const [page, setPageRaw] = useState(1);
  const [search, setSearchRaw] = useState('');
  const [activeFilter, setActiveFilterRaw] = useState<boolean | undefined>(undefined);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search — reset to page 1 when the debounced value updates
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPageRaw(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const setSearch = useCallback((s: string) => {
    setSearchRaw(s);
  }, []);

  const setActiveFilter = useCallback((a: boolean | undefined) => {
    setActiveFilterRaw(a);
    setPageRaw(1);
  }, []);

  const setPage = useCallback((p: number) => {
    setPageRaw(p);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await productService.list(page, initialPageSize, {
        search: debouncedSearch || undefined,
        active: activeFilter,
      });
      setData(result);
    } catch {
      setError('Falha ao carregar produtos');
    } finally {
      setLoading(false);
    }
  }, [page, initialPageSize, debouncedSearch, activeFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const totalPages = useMemo(() => {
    if (!data) return 0;
    return Math.ceil(data.total / data.pageSize);
  }, [data]);

  const deleteProduct = useCallback(async (id: number) => {
    await productService.delete(id);
    await fetchProducts();
  }, [fetchProducts]);

  return {
    products: data?.items ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? page,
    pageSize: data?.pageSize ?? initialPageSize,
    totalPages,
    loading,
    error,
    search,
    activeFilter,
    setPage,
    setSearch,
    setActiveFilter,
    refresh: fetchProducts,
    deleteProduct,
  };
}
