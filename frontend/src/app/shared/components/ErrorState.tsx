import React from 'react';

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  action,
  className = '',
}) => {
  return (
    <div className={`text-center py-3xl ${className}`}>
      <div className="text-4xl mb-lg">⚠️</div>
      <p className="text-section-title text-expense mb-md">{title}</p>
      {description && (
        <p className="text-body text-text-muted mb-lg">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center justify-center px-lg py-sm bg-primary hover:bg-primary-hover text-white rounded-sm font-medium transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
