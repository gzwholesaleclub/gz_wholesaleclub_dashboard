import { Loader2, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface RefetchButtonProps {
  onRefetch: () => Promise<any>;
  isLoading?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function RefetchButton({ 
  onRefetch, 
  isLoading = false, 
  className = '',
  size = 'md'
}: RefetchButtonProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefetch = async () => {
    if (isRefreshing || isLoading) return;
    
    setIsRefreshing(true);
    try {
      await onRefetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const isDisabled = isRefreshing || isLoading;

  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-2.5'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <button
      onClick={handleRefetch}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center text-gray-600 hover:text-gray-800 
        disabled:text-gray-400 disabled:cursor-not-allowed rounded-md
        border border-gray-300 hover:border-gray-400 disabled:border-gray-200
        hover:bg-gray-100 disabled:hover:bg-transparent
        transition-colors duration-200
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {isDisabled ? (
        <Loader2 className={`animate-spin ${iconSizes[size]}`} />
      ) : (
        <RefreshCw className={iconSizes[size]} />
      )}
    </button>
  );
}
