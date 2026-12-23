import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`
        flex flex-col md:flex-row md:items-center md:justify-between gap-lg
        ${className}
      `}
    >
      <div>
        <h1 className="text-page-title text-text">{title}</h1>
        {description && (
          <p className="text-secondary text-text-muted mt-sm">{description}</p>
        )}
      </div>
      {action && (
        <button className="inline-flex items-center justify-center px-lg py-sm bg-primary hover:bg-primary-hover text-white rounded-sm font-medium transition-colors w-full md:w-auto">
          {action.icon && <span className="mr-sm">{action.icon}</span>}
          {action.label}
        </button>
      )}
    </div>
  );
};
