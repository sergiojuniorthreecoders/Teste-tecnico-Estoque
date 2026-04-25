'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { productService } from '@/services/products';
import { ProductForm } from '@/components/ui/ProductForm';
import { Product, ProductFormData } from '@/types';

export default function EditProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productService.getById(Number(params.id))
      .then(setProduct)
      .catch(() => setError('Produto não encontrado'))
      .finally(() => setFetching(false));
  }, [params.id]);

  async function handleSubmit(data: ProductFormData) {
    setError('');
    setLoading(true);
    try {
      await productService.update(Number(params.id), data);
      router.push('/products');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Erro ao atualizar produto';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Produto</h1>
          <p className="text-sm text-gray-500 mt-0.5">Atualize os dados do produto</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {fetching ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 flex justify-center">
          <svg className="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {product && (
            <ProductForm
              defaultValues={product}
              onSubmit={handleSubmit}
              loading={loading}
              submitLabel="Salvar Alterações"
            />
          )}
        </div>
      )}
    </div>
  );
}
