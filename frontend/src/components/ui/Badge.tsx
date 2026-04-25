import { clsx } from 'clsx';

interface BadgeProps {
  active: boolean;
}

export function Badge({ active }: BadgeProps) {
  return (
    <span className={clsx(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      active
        ? 'bg-green-100 text-green-800'
        : 'bg-gray-100 text-gray-600'
    )}>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
