'use client';

import { useCallback, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Product } from '@/types';
import { Badge } from './Badge';
import { Button } from './Button';
import { Modal } from './Modal';

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const confirmProduct = confirmId !== null
    ? products.find((p) => p.id === confirmId) ?? null
    : null;

  const handleDeleteRequest = useCallback((id: string) => {
    setConfirmId(id);
  }, []);

  const handleCancel = useCallback(() => {
    setConfirmId(null);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (confirmId === null) return;
    setConfirmId(null);
    setDeletingId(confirmId);
    try {
      await onDelete(confirmId);
    } finally {
      setDeletingId(null);
    }
  }, [confirmId, onDelete]);

  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        Nenhum produto encontrado.
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Nome</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-right">Estoque</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
                <td className="px-4 py-3 font-mono text-gray-600">{product.sku}</td>
                <td className="px-4 py-3 text-right">{product.stock}</td>
                <td className="px-4 py-3 text-center">
                  <Badge active={product.active} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(product)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deletingId === product.id}
                      onClick={() => handleDeleteRequest(product.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={confirmId !== null}
        onClose={handleCancel}
        title="Excluir produto"
        description={confirmProduct ? `"${confirmProduct.name}" será removido permanentemente.` : undefined}
        size="sm"
      >
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirm}>
            Excluir
          </Button>
        </div>
      </Modal>
    </>
  );
}
