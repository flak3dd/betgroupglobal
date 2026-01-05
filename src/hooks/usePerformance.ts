'use client';

import { useEffect, useCallback, useRef } from 'react';

interface PerformanceMetrics {
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  fcp?: number; // First Contentful Paint
  ttfb?: number; // Time to First Byte
}

interface UsePerformanceOptions {
  reportMetrics?: boolean;
  thresholds?: {
    lcp?: number;
    fid?: number;
    cls?: number;
  };
  onMetricReceived?: (metric: { name: string; value: number; rating: 'good' | 'needs-improvement' | 'poor' }) => void;
}

export function usePerformance(options: UsePerformanceOptions = {}) {
  const metricsRef = useRef<PerformanceMetrics>({});
  const { reportMetrics = true, thresholds = {}, onMetricReceived } = options;

  // Default thresholds based on Google's Core Web Vitals
  const defaultThresholds = {
    lcp: 2500, // Good < 2.5s, Needs improvement < 4s, Poor >= 4s
    fid: 100,  // Good < 100ms, Needs improvement < 300ms, Poor >= 300ms
    cls: 0.1,  // Good < 0.1, Needs improvement < 0.25, Poor >= 0.25
  };

  const finalThresholds = { ...defaultThresholds, ...thresholds };

  const getRating = useCallback((name: string, value: number): 'good' | 'needs-improvement' | 'poor' => {
    switch (name) {
      case 'LCP':
        return value < finalThresholds.lcp ? 'good' : value < finalThresholds.lcp * 1.6 ? 'needs-improvement' : 'poor';
      case 'FID':
        return value < finalThresholds.fid ? 'good' : value < finalThresholds.fid * 3 ? 'needs-improvement' : 'poor';
      case 'CLS':
        return value < finalThresholds.cls ? 'good' : value < finalThresholds.cls * 2.5 ? 'needs-improvement' : 'poor';
      default:
        return 'good';
    }
  }, [finalThresholds]);

  const reportMetric = useCallback((metric: { name: string; value: number }) => {
    const rating = getRating(metric.name, metric.value);
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${metric.name}: ${metric.value.toFixed(2)}ms (${rating})`);
    }

    // Store metric
    metricsRef.current = {
      ...metricsRef.current,
      [metric.name.toLowerCase()]: metric.value,
    };

    // Call user callback
    onMetricReceived?.({ ...metric, rating });

    // Report to analytics service in production
    if (reportMetrics && process.env.NODE_ENV === 'production') {
      // Replace with your analytics service (Google Analytics, Mixpanel, etc.)
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', metric.name, {
          custom_map: { metric_1: 'performance_metric' },
          metric_1: metric.value,
          metric_rating: rating,
        });
      }

      // Send to custom API endpoint
      fetch('/api/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metric: metric.name,
          value: metric.value,
          rating,
          url: window.location.pathname,
          timestamp: Date.now(),
        }),
      }).catch(error => {
        console.warn('Failed to report performance metric:', error);
      });
    }
  }, [reportMetrics, onMetricReceived, getRating]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('PerformanceObserver' in window)) {
      return;
    }

    // Web Vitals measurement
    const observePerformance = () => {
      // Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        reportMetric({ name: 'LCP', value: lastEntry.startTime });
      });

      try {
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      } catch (e) {
        // Fallback for browsers that don't support this metric
        console.warn('LCP measurement not supported');
      }

      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          // Only report the first FID value
          // Type guard for PerformanceEventTiming which has processingStart
          const fidEntry = entry as any;
          if (fidEntry.processingStart !== undefined) {
            const fid = fidEntry.processingStart - entry.startTime;
            reportMetric({ name: 'FID', value: fid });
          }
          fidObserver.disconnect();
          break;
        }
      });

      try {
        fidObserver.observe({ type: 'first-input', buffered: true });
      } catch (e) {
        console.warn('FID measurement not supported');
      }

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          // Type guard for LayoutShift entry
          const clsEntry = entry as any;
          if (!clsEntry.hadRecentInput && clsEntry.value !== undefined) {
            clsValue += clsEntry.value;
          }
        }
      });

      try {
        clsObserver.observe({ type: 'layout-shift', buffered: true });

        // Report CLS when the page is about to be unloaded
        const reportCLS = () => reportMetric({ name: 'CLS', value: clsValue });
        window.addEventListener('beforeunload', reportCLS);
        
        // Also report after a delay for SPAs
        setTimeout(reportCLS, 5000);
      } catch (e) {
        console.warn('CLS measurement not supported');
      }

      // First Contentful Paint (FCP)
      const fcpObserver = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            reportMetric({ name: 'FCP', value: entry.startTime });
          }
        }
      });

      try {
        fcpObserver.observe({ type: 'paint', buffered: true });
      } catch (e) {
        console.warn('FCP measurement not supported');
      }

      // Navigation timing for TTFB
      if (performance.getEntriesByType) {
        const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        if (navigationEntries.length > 0) {
          const navEntry = navigationEntries[0];
          const ttfb = navEntry.responseStart - navEntry.requestStart;
          reportMetric({ name: 'TTFB', value: ttfb });
        }
      }

      return () => {
        lcpObserver.disconnect();
        fidObserver.disconnect();
        clsObserver.disconnect();
        fcpObserver.disconnect();
      };
    };

    const cleanup = observePerformance();

    return cleanup;
  }, [reportMetric]);

  // Additional utility functions
  const measureRender = useCallback((name: string, fn: () => void) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${name} render time: ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  }, []);

  const measureAsync = useCallback(async (name: string, fn: () => Promise<any>) => {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    const duration = end - start;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${name} async operation: ${duration.toFixed(2)}ms`);
    }
    
    return { result, duration };
  }, []);

  const getMetrics = useCallback(() => {
    return { ...metricsRef.current };
  }, []);

  return {
    measureRender,
    measureAsync,
    getMetrics,
  };
}

// Hook for component-level performance measurement
export function useComponentPerformance(componentName: string) {
  const renderCountRef = useRef(0);
  const mountTimeRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    mountTimeRef.current = performance.now();
    renderCountRef.current += 1;

    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} mounted (render #${renderCountRef.current})`);
    }

    return () => {
      if (mountTimeRef.current) {
        const lifespan = performance.now() - mountTimeRef.current;
        if (process.env.NODE_ENV === 'development') {
          console.log(`${componentName} unmounted after ${lifespan.toFixed(2)}ms`);
        }
      }
    };
  }, [componentName]);

  const trackInteraction = useCallback((interactionName: string) => {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      if (process.env.NODE_ENV === 'development') {
        console.log(`${componentName} ${interactionName}: ${duration.toFixed(2)}ms`);
      }
    };
  }, [componentName]);

  return {
    renderCount: renderCountRef.current,
    trackInteraction,
  };
}

// Resource loading optimization
export function useResourcePreloader() {
  const preloadResource = useCallback((href: string, as: string, type?: string) => {
    if (typeof window === 'undefined') return;

    // Check if resource is already preloaded
    const existing = document.querySelector(`link[href="${href}"]`);
    if (existing) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    if (type) link.type = type;
    
    document.head.appendChild(link);
  }, []);

  const preloadImage = useCallback((src: string) => {
    const img = new Image();
    img.src = src;
  }, []);

  const preloadFont = useCallback((href: string) => {
    preloadResource(href, 'font', 'font/woff2');
  }, [preloadResource]);

  return {
    preloadResource,
    preloadImage,
    preloadFont,
  };
}

// Memory usage monitoring (for development)
export function useMemoryMonitor() {
  const checkMemory = useCallback(() => {
    if (typeof window !== 'undefined' && 'memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1048576), // MB
        total: Math.round(memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
      };
    }
    return null;
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      const interval = setInterval(() => {
        const memory = checkMemory();
        if (memory) {
          console.log(`Memory: ${memory.used}MB / ${memory.total}MB (limit: ${memory.limit}MB)`);
        }
      }, 10000); // Check every 10 seconds

      return () => clearInterval(interval);
    }
  }, [checkMemory]);

  return { checkMemory };
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}