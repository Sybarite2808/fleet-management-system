import { memo } from 'react';

interface ErrorBannerProps {
  message: string;
  className?: string;
}

export const ErrorBanner = memo<ErrorBannerProps>(({ message, className = '' }) => {
  return (
    <div className={`bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md ${className}`}>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
});

ErrorBanner.displayName = 'ErrorBanner';
