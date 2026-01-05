'use client';

import dynamic from 'next/dynamic';
import { ComponentType } from 'react';

// Loading fallback component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
  </div>
);

// Dynamically imported heavy components for code splitting
export const DynamicInteractiveDemo = dynamic(
  () => import('./InteractiveDemo'),
  {
    loading: () => <LoadingSpinner />,
    ssr: false, // Disable SSR for performance-heavy interactive components
  }
);

export const DynamicParticleBackground = dynamic(
  () => import('./ParticleBackground'),
  {
    loading: () => null, // No loading state needed for background
    ssr: false, // Disable SSR as it's client-only canvas animation
  }
);

export const DynamicPaymentModal = dynamic(
  () => import('./PaymentModal'),
  {
    loading: () => <LoadingSpinner />,
    ssr: false, // Payment forms should be client-side only
  }
);

export const DynamicBrickCardForm = dynamic(
  () => import('./BrickCardForm'),
  {
    loading: () => <LoadingSpinner />,
    ssr: false, // Payment forms should be client-side only
  }
);

// Lazy load testimonials section as it's below the fold
export const DynamicTestimonialsSection = dynamic(
  () => import('./TestimonialsSection'),
  {
    loading: () => <LoadingSpinner />,
  }
);

// Lazy load stats section as it's below the fold
export const DynamicStatsSection = dynamic(
  () => import('./StatsSection'),
  {
    loading: () => <LoadingSpinner />,
  }
);

// Platform showcase can be lazy loaded
export const DynamicPlatformShowcase = dynamic(
  () => import('./PlatformShowcase'),
  {
    loading: () => <LoadingSpinner />,
  }
);