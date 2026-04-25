'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { Badge } from './Badge';
import { Button } from './Button';

interface ProductTableProps {
  products: Product[];
  onDelete: (id: number) => Promise<void>;
}

export function ProductTable({ products, onDelete }: ProductTableProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // useCallback: passed as prop to each row — prevents all rows from re-rendering
  // when an unrelated deletion completes.
  const handleDelete = useCallback(async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  }, [onDelete]);

  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        No products found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
          <tr>
            <th className="px-4 py-3 text-left">ID</th>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">SKU</th>
            <th className="px-4 py-3 text-right">Stock</th>
            <th className="px-4 py-3 text-center">Status</th>
            <th className="px-4 py-3 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 text-gray-400">{product.id}</td>
              <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
              <td className="px-4 py-3 font-mono text-gray-600">{product.sku}</td>
              <td className="px-4 py-3 text-right">{product.stock}</td>
              <td className="px-4 py-3 text-center">
                <Badge active={product.active} />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-center gap-2">
                  <Link href={`/products/${product.id}/edit`}>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={deletingId === product.id}
                    onClick={() => handleDelete(product.id)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
