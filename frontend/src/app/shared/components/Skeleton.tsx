import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rectangular',
  width,
  height,
  className = '',
  ...props
}) => {
  const variantStyles = {
    text: 'rounded-xs h-5',
    circular: 'rounded-full',
    rectangular: 'rounded-sm',
  };

  return (
    <div
      className={`
        bg-gradient-to-r from-bg to-bg/50 animate-pulse
        ${variantStyles[variant]}
        ${className}
      `}
      style={{
        width: width ? (typeof width === 'number' ? `${width}px` : width) : '100%',
        height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
      }}
      {...props}
    />
  );
};
