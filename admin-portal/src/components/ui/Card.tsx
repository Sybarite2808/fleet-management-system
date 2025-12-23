import { memo } from 'react';
import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export const Card = memo<CardProps>(({ className = '', children, ...props }) => {
  return (
    <div 
      className={`bg-white rounded-lg shadow-sm border border-zinc-200 p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';
