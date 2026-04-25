'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, Search } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useAuth } from '@/context/AuthContext';
import { productService } from '@/services/products';
import { ProductTable } from '@/components/ui/ProductTable';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from '@/components/ui/ProductForm';
import { Product, ProductFormData } from '@/types';

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const {
    products, total, page, totalPages, loading, error,
    search, activeFilter,
    setPage, setSearch, setActiveFilter,
    deleteProduct, refresh,
  } = useProducts();

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const adminDefaultApplied = useRef(false);
  useEffect(() => {
    if (isAdmin && !adminDefaultApplied.current) {
      adminDefaultApplied.current = true;
      setActiveFilter(true);
    }
  }, [isAdmin, setActiveFilter]);

  const openModal = useCallback(() => {
    setSaveError('');
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => setModalOpen(false), []);

  const openEditModal = useCallback((product: Product) => {
    setEditError('');
    setEditingProduct(product);
  }, []);

  const closeEditModal = useCallback(() => setEditingProduct(null), []);

  const handleUpdate = useCallback(async (data: ProductFormData) => {
    if (!editingProduct) return;
    setEditError('');
    setEditSaving(true);
    try {
      await productService.update(editingProduct.id, data);
      setEditingProduct(null);
      refresh();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erro ao atualizar produto';
      setEditError(msg);
    } finally {
      setEditSaving(false);
    }
  }, [editingProduct, refresh]);

  const handleCreate = useCallback(async (data: ProductFormData) => {
    setSaveError('');
    setSaving(true);
    try {
      await productService.create(data);
      setModalOpen(false);
      refresh();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erro ao criar produto';
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  }, [refresh]);

  const statusLabel =
    activeFilter === true ? 'ativo' : activeFilter === false ? 'inativo' : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {total} produto{total !== 1 ? 's' : ''}{statusLabel ? ` ${statusLabel}${total !== 1 ? 's' : ''}` : ' cadastrado'}{total !== 1 && !statusLabel ? 's' : ''}
          </p>
        </div>
        <Button onClick={openModal}>
          <Plus className="w-4 h-4 mr-1.5" />
          Novo Produto
        </Button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <div className="relative flex-1 min-w-0 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nome ou SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {isAdmin && (
          <select
            value={activeFilter === true ? 'true' : activeFilter === false ? 'false' : 'all'}
            onChange={(e) => {
              const v = e.target.value;
              setActiveFilter(v === 'true' ? true : v === 'false' ? false : undefined);
            }}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
          >
            <option value="true">Apenas ativos</option>
            <option value="false">Apenas inativos</option>
            <option value="all">Todos</option>
          </select>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 flex justify-center">
          <svg className="animate-spin h-7 w-7 text-blue-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <ProductTable products={products} onEdit={openEditModal} onDelete={deleteProduct} />
          <div className="px-4 pb-4">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Novo Produto"
        description="Preencha os dados para cadastrar um novo produto"
      >
        {saveError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">
            {saveError}
          </div>
        )}
        <ProductForm
          onSubmit={handleCreate}
          onCancel={closeModal}
          loading={saving}
          submitLabel="Criar Produto"
        />
      </Modal>

      <Modal
        open={editingProduct !== null}
        onClose={closeEditModal}
        title="Editar Produto"
        description={editingProduct ? `Editando "${editingProduct.name}"` : undefined}
      >
        {editError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">
            {editError}
          </div>
        )}
        <ProductForm
          defaultValues={editingProduct ?? undefined}
          onSubmit={handleUpdate}
          onCancel={closeEditModal}
          loading={editSaving}
          submitLabel="Salvar Alterações"
        />
      </Modal>
    </div>
  );
}
