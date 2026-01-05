'use client';

import React from 'react';

// Layout utility components for consistent spacing

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

interface GridProps {
  children: React.ReactNode;
  className?: string;
  cols?: 1 | 2 | 3 | 4 | 6;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  responsive?: boolean;
}

// Section component with consistent vertical spacing
export const Section: React.FC<SectionProps> = ({ 
  children, 
  className = '', 
  size = 'md' 
}) => {
  const sizeMap = {
    sm: 'py-8 md:py-12',
    md: 'py-12 md:py-20',
    lg: 'py-20 md:py-32'
  };
  
  return (
    <section className={`${sizeMap[size]} ${className}`}>
      {children}
    </section>
  );
};

// Container component with responsive horizontal spacing
export const Container: React.FC<ContainerProps> = ({ 
  children, 
  className = '', 
  size = 'xl' 
}) => {
  const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
    full: 'w-full'
  };
  
  return (
    <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${sizeMap[size]} ${className}`}>
      {children}
    </div>
  );
};

// Grid component with responsive columns and gaps
export const Grid: React.FC<GridProps> = ({ 
  children, 
  className = '', 
  cols = 3, 
  gap = 'lg',
  responsive = true
}) => {
  const colsMap = {
    1: 'grid-cols-1',
    2: responsive ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2',
    3: responsive ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-3',
    4: responsive ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-4',
    6: responsive ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-6'
  };
  
  const gapMap = {
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8'
  };
  
  return (
    <div className={`grid ${colsMap[cols]} ${gapMap[gap]} ${className}`}>
      {children}
    </div>
  );
};

// Section header with consistent typography spacing
export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  className?: string;
}> = ({ title, subtitle, className = '' }) => {
  return (
    <div className={`text-center mb-12 md:mb-16 ${className}`}>
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400 mb-4">
        {title}
      </h2>
      {subtitle && (
        <p className="text-base sm:text-lg text-gray-400 max-w-3xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

// Card component with consistent padding and hover effects
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  hover?: boolean;
}> = ({ 
  children, 
  className = '', 
  size = 'md', 
  hover = true 
}) => {
  const sizeMap = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };
  
  const hoverClass = hover ? 'transition-all duration-300 hover:shadow-lg hover:scale-105' : '';
  
  return (
    <div className={`rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 ${sizeMap[size]} ${hoverClass} ${className}`}>
      {children}
    </div>
  );
};

// Flex utilities
export const FlexCenter: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
};

export const FlexBetween: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
};

// Spacing utility
export const Stack: React.FC<{
  children: React.ReactNode;
  space?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  className?: string;
}> = ({ children, space = 'md', className = '' }) => {
  const spaceMap = {
    xs: 'space-y-2',
    sm: 'space-y-3',
    md: 'space-y-4',
    lg: 'space-y-6',
    xl: 'space-y-8',
    '2xl': 'space-y-12',
    '3xl': 'space-y-16'
  };
  
  return (
    <div className={`flex flex-col ${spaceMap[space]} ${className}`}>
      {children}
    </div>
  );
};

export const Inline: React.FC<{
  children: React.ReactNode;
  space?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  className?: string;
}> = ({ children, space = 'md', className = '' }) => {
  const spaceMap = {
    xs: 'space-x-2',
    sm: 'space-x-3',
    md: 'space-x-4',
    lg: 'space-x-6',
    xl: 'space-x-8',
    '2xl': 'space-x-12',
    '3xl': 'space-x-16'
  };
  
  return (
    <div className={`flex flex-wrap items-center ${spaceMap[space]} ${className}`}>
      {children}
    </div>
  );
};

// Rhythm component for content flow
export const Rhythm: React.FC<{
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ children, size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'space-y-4',
    md: 'space-y-6',
    lg: 'space-y-8'
  };
  
  return (
    <div className={`flex flex-col ${sizeMap[size]} ${className}`}>
      {children}
    </div>
  );
};

// Button with consistent spacing
export const Button: React.FC<{
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '',
  onClick,
  disabled = false
}) => {
  const sizeMap = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  const variantMap = {
    primary: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg',
    secondary: 'bg-gray-800 text-gray-100 border border-gray-700 hover:bg-gray-700',
    ghost: 'text-gray-300 hover:text-white hover:bg-gray-800 bg-transparent'
  };
  
  return (
    <button 
      className={`${sizeMap[size]} ${variantMap[variant]} rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default {
  Section,
  Container,
  Grid,
  SectionHeader,
  Card,
  FlexCenter,
  FlexBetween,
  Stack,
  Inline,
  Rhythm,
  Button
};