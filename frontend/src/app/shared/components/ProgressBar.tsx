import React from 'react';

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: 'default' | 'income' | 'expense' | 'warning';
  showLabel?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  variant = 'default',
  showLabel = false,
  className = '',
  ...props
}) => {
  const percentage = Math.min((value / max) * 100, 100);

  const variantStyles = {
    default: 'bg-primary',
    income: 'bg-income',
    expense: 'bg-expense',
    warning: 'bg-warning',
  };

  return (
    <div className={`space-y-sm ${className}`} {...props}>
      <div className="w-full h-2 bg-bg rounded-full overflow-hidden">
        <div
          className={`h-full ${variantStyles[variant]} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="text-secondary text-text-muted">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
};
