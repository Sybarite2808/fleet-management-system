import { memo } from 'react';

interface SkeletonProps {
  height?: string;
  className?: string;
}

export const Skeleton = memo<SkeletonProps>(({ height = '20px', className = '' }) => {
  return (
    <div 
      className={`animate-pulse bg-zinc-200 rounded ${className}`}
      style={{ height }}
    />
  );
});

Skeleton.displayName = 'Skeleton';
