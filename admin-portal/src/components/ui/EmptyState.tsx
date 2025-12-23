import { memo } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: string;
}

export const EmptyState = memo<EmptyStateProps>(({ title, description, icon = '📋' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-zinc-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-zinc-600">{description}</p>}
    </div>
  );
});

EmptyState.displayName = 'EmptyState';
