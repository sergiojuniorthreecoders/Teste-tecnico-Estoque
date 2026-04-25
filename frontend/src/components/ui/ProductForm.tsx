'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Product, ProductFormData } from '@/types';
import { Input } from './Input';
import { Button } from './Button';

const schema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  sku: z.string().min(1, 'SKU obrigatório'),
  stock: z.coerce.number().int().min(0, 'Estoque deve ser ≥ 0'),
  active: z.boolean(),
});

interface ProductFormProps {
  defaultValues?: Partial<Product>;
  onSubmit: (data: ProductFormData) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  submitLabel?: string;
}

export function ProductForm({
  defaultValues,
  onSubmit,
  onCancel,
  loading,
  submitLabel = 'Salvar',
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      sku: defaultValues?.sku ?? '',
      stock: defaultValues?.stock ?? 0,
      active: defaultValues?.active ?? true,
    },
  });

  const handleCancel = onCancel ?? (() => window.history.back());

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Nome"
        placeholder="Nome do produto"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="SKU"
        placeholder="ex: PROD-001"
        error={errors.sku?.message}
        {...register('sku')}
      />
      <Input
        label="Estoque"
        type="number"
        min={0}
        error={errors.stock?.message}
        {...register('stock')}
      />
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="active"
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          {...register('active')}
        />
        <label htmlFor="active" className="text-sm font-medium text-gray-700">
          Ativo
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
        <Button type="button" variant="secondary" onClick={handleCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
