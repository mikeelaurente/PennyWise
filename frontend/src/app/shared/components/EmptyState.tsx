import React from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`text-center py-3xl ${className}`}>
      <p className="text-section-title text-text mb-md">{title}</p>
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
