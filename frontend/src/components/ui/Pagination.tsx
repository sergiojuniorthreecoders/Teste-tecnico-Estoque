'use client';

import { useCallback } from 'react';
import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  // useCallback: handlers passed to Button components — stable reference avoids re-renders.
  const handlePrev = useCallback(() => onPageChange(page - 1), [page, onPageChange]);
  const handleNext = useCallback(() => onPageChange(page + 1), [page, onPageChange]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-sm text-gray-600">
        Page <span className="font-medium">{page}</span> of{' '}
        <span className="font-medium">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={handlePrev} disabled={page <= 1}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" onClick={handleNext} disabled={page >= totalPages}>
          Next
        </Button>
      </div>
    </div>
  );
}
