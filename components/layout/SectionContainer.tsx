import type { ReactNode } from 'react';

interface SectionContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'sm' | 'md' | 'lg';
  id?: string;
}

const maxWidthClasses = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-full',
};

const paddingClasses = {
  sm: 'px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20',
  md: 'px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28',
  lg: 'px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36',
};

export default function SectionContainer({
  children,
  className = '',
  maxWidth = 'xl',
  padding = 'md',
  id,
}: SectionContainerProps) {
  return (
    <section id={id} className={`relative ${paddingClasses[padding]} ${className}`}>
      <div className={`${maxWidthClasses[maxWidth]} mx-auto`}>
        {children}
      </div>
    </section>
  );
}
