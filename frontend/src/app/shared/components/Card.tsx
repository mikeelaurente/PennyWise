import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  noPadding = false,
  ...props
}) => {
  return (
    <div
      className={`
        bg-surface border border-border rounded-md
        ${!noPadding ? 'p-lg' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
