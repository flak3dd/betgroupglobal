'use client';

import { usePerformance } from '@/hooks/usePerformance';
import { useEffect, useState } from 'react';

interface PerformanceData {
  lcp?: number;
  fid?: number;
  cls?: number;
  fcp?: number;
  ttfb?: number;
}

export default function PerformanceMonitor() {
  const [performanceData, setPerformanceData] = useState<PerformanceData>({});
  const [showMonitor, setShowMonitor] = useState(false);

  const { getMetrics } = usePerformance({
    reportMetrics: process.env.NODE_ENV === 'development',
    onMetricReceived: (metric) => {
      setPerformanceData(prev => ({
        ...prev,
        [metric.name.toLowerCase()]: metric.value
      }));
      
      // Log performance issues in development
      if (process.env.NODE_ENV === 'development') {
        if (metric.rating === 'poor') {
          console.warn(`Performance issue detected: ${metric.name} = ${metric.value.toFixed(2)}ms (${metric.rating})`);
        }
      }
    }
  });

  useEffect(() => {
    // Show performance monitor in development mode
    setShowMonitor(process.env.NODE_ENV === 'development');

    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      const longTaskObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry: any) => {
          if (entry.duration > 50) { // Tasks longer than 50ms
            console.warn(`Long task detected: ${entry.duration.toFixed(2)}ms`);
          }
        });
      });

      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        // Not supported in all browsers
      }

      return () => longTaskObserver.disconnect();
    }
  }, []);

  const getRating = (value: number | undefined, thresholds: { good: number; poor: number }) => {
    if (!value) return 'unknown';
    if (value < thresholds.good) return 'good';
    if (value < thresholds.poor) return 'needs-improvement';
    return 'poor';
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'good': return 'text-green-400';
      case 'needs-improvement': return 'text-yellow-400';
      case 'poor': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  if (!showMonitor) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 border border-gray-700 rounded-lg p-4 text-sm z-50 max-w-xs">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-white font-semibold">Performance Monitor</h3>
        <button
          onClick={() => setShowMonitor(false)}
          className="text-gray-400 hover:text-white"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-1">
        {/* Largest Contentful Paint */}
        <div className="flex justify-between">
          <span className="text-gray-300">LCP:</span>
          <span className={getRatingColor(getRating(performanceData.lcp, { good: 2500, poor: 4000 }))}>
            {performanceData.lcp ? `${performanceData.lcp.toFixed(0)}ms` : 'N/A'}
          </span>
        </div>

        {/* First Input Delay */}
        <div className="flex justify-between">
          <span className="text-gray-300">FID:</span>
          <span className={getRatingColor(getRating(performanceData.fid, { good: 100, poor: 300 }))}>
            {performanceData.fid ? `${performanceData.fid.toFixed(0)}ms` : 'N/A'}
          </span>
        </div>

        {/* Cumulative Layout Shift */}
        <div className="flex justify-between">
          <span className="text-gray-300">CLS:</span>
          <span className={getRatingColor(getRating(performanceData.cls, { good: 0.1, poor: 0.25 }))}>
            {performanceData.cls ? performanceData.cls.toFixed(3) : 'N/A'}
          </span>
        </div>

        {/* First Contentful Paint */}
        <div className="flex justify-between">
          <span className="text-gray-300">FCP:</span>
          <span className={getRatingColor(getRating(performanceData.fcp, { good: 1800, poor: 3000 }))}>
            {performanceData.fcp ? `${performanceData.fcp.toFixed(0)}ms` : 'N/A'}
          </span>
        </div>

        {/* Time to First Byte */}
        <div className="flex justify-between">
          <span className="text-gray-300">TTFB:</span>
          <span className={getRatingColor(getRating(performanceData.ttfb, { good: 800, poor: 1800 }))}>
            {performanceData.ttfb ? `${performanceData.ttfb.toFixed(0)}ms` : 'N/A'}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-gray-700">
        <div className="text-xs text-gray-400">
          <div className="flex justify-between">
            <span>Memory:</span>
            <span>
              {(performance as any).memory 
                ? `${Math.round((performance as any).memory.usedJSHeapSize / 1048576)}MB`
                : 'N/A'
              }
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}