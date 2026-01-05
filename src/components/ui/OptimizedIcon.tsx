'use client';

import { memo, lazy, Suspense } from 'react';
import { LucideProps } from 'lucide-react';

// Icon fallback component
const IconFallback = ({ className = "w-6 h-6" }: { className?: string }) => (
  <div 
    className={`${className} bg-gray-700/20 rounded animate-pulse`}
    role="img" 
    aria-label="Loading icon"
  />
);

// Lazy load commonly used icons
const lazyIcons = {
  // Navigation and UI
  Menu: lazy(() => import('lucide-react').then(mod => ({ default: mod.Menu }))),
  X: lazy(() => import('lucide-react').then(mod => ({ default: mod.X }))),
  ChevronDown: lazy(() => import('lucide-react').then(mod => ({ default: mod.ChevronDown }))),
  ExternalLink: lazy(() => import('lucide-react').then(mod => ({ default: mod.ExternalLink }))),
  
  // Actions
  Play: lazy(() => import('lucide-react').then(mod => ({ default: mod.Play }))),
  Download: lazy(() => import('lucide-react').then(mod => ({ default: mod.Download }))),
  Share: lazy(() => import('lucide-react').then(mod => ({ default: mod.Share }))),
  Heart: lazy(() => import('lucide-react').then(mod => ({ default: mod.Heart }))),
  
  // Status and feedback
  CheckCircle: lazy(() => import('lucide-react').then(mod => ({ default: mod.CheckCircle }))),
  AlertCircle: lazy(() => import('lucide-react').then(mod => ({ default: mod.AlertCircle }))),
  Info: lazy(() => import('lucide-react').then(mod => ({ default: mod.Info }))),
  Loader2: lazy(() => import('lucide-react').then(mod => ({ default: mod.Loader2 }))),
  
  // Business/Gaming specific
  CreditCard: lazy(() => import('lucide-react').then(mod => ({ default: mod.CreditCard }))),
  Globe: lazy(() => import('lucide-react').then(mod => ({ default: mod.Globe }))),
  Shield: lazy(() => import('lucide-react').then(mod => ({ default: mod.Shield }))),
  Zap: lazy(() => import('lucide-react').then(mod => ({ default: mod.Zap }))),
  TrendingUp: lazy(() => import('lucide-react').then(mod => ({ default: mod.TrendingUp }))),
  Users: lazy(() => import('lucide-react').then(mod => ({ default: mod.Users }))),
  Star: lazy(() => import('lucide-react').then(mod => ({ default: mod.Star }))),
  Gift: lazy(() => import('lucide-react').then(mod => ({ default: mod.Gift }))),
  Target: lazy(() => import('lucide-react').then(mod => ({ default: mod.Target }))),
  Gamepad2: lazy(() => import('lucide-react').then(mod => ({ default: mod.Gamepad2 }))),
  
  // Social
  Twitter: lazy(() => import('lucide-react').then(mod => ({ default: mod.Twitter }))),
  Github: lazy(() => import('lucide-react').then(mod => ({ default: mod.Github }))),
  Linkedin: lazy(() => import('lucide-react').then(mod => ({ default: mod.Linkedin }))),
  Mail: lazy(() => import('lucide-react').then(mod => ({ default: mod.Mail }))),
};

type IconName = keyof typeof lazyIcons;

interface OptimizedIconProps extends Omit<LucideProps, 'ref'> {
  name: IconName;
  className?: string;
  fallbackClassName?: string;
}

const OptimizedIcon = memo(({ 
  name, 
  className = "w-6 h-6", 
  fallbackClassName,
  ...props 
}: OptimizedIconProps) => {
  const LazyIcon = lazyIcons[name];
  
  if (!LazyIcon) {
    console.warn(`Icon "${name}" not found in lazy icons`);
    return <IconFallback className={fallbackClassName || className} />;
  }

  return (
    <Suspense fallback={<IconFallback className={fallbackClassName || className} />}>
      <LazyIcon className={className} {...props} />
    </Suspense>
  );
});

OptimizedIcon.displayName = 'OptimizedIcon';

export default OptimizedIcon;
export type { IconName };