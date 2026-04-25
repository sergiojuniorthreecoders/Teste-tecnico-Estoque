'use client';

import { useCallback } from 'react';
import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const handlePrev = useCallback(() => onPageChange(page - 1), [page, onPageChange]);
  const handleNext = useCallback(() => onPageChange(page + 1), [page, onPageChange]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-sm text-gray-600">
        Página <span className="font-medium">{page}</span> de{' '}
        <span className="font-medium">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={handlePrev} disabled={page <= 1}>
          Anterior
        </Button>
        <Button variant="secondary" size="sm" onClick={handleNext} disabled={page >= totalPages}>
          Próximo
        </Button>
      </div>
    </div>
  );
}
