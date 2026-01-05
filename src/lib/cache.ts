'use client';

// Cache implementation for client-side API responses
class APICache {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private maxSize = 100; // Maximum cache entries
  
  set(key: string, data: any, ttlSeconds: number = 300): void {
    // Clear old entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }
    
    this.cache.set(key, {
      data: JSON.parse(JSON.stringify(data)), // Deep copy to prevent mutations
      timestamp: Date.now(),
      ttl: ttlSeconds * 1000,
    });
  }
  
  get(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }
  
  clear(): void {
    this.cache.clear();
  }
  
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }
  
  delete(key: string): void {
    this.cache.delete(key);
  }
  
  size(): number {
    return this.cache.size;
  }
}

// Global cache instance
const cache = new APICache();

// Optimized fetch wrapper with caching, retries, and timeouts
export async function cachedFetch(
  url: string,
  options: RequestInit = {},
  cacheSeconds: number = 300,
  useCache: boolean = true
): Promise<any> {
  const cacheKey = `${url}:${JSON.stringify(options)}`;
  
  // Try to get from cache first
  if (useCache && cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  // Set up fetch with timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Cache successful responses
    if (useCache) {
      cache.set(cacheKey, data, cacheSeconds);
    }
    
    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    
    // Return cached data as fallback if available
    if (cache.has(cacheKey)) {
      console.warn('Fetch failed, returning cached data:', error);
      return cache.get(cacheKey);
    }
    
    throw error;
  }
}

// Optimized API request with retries and exponential backoff
export async function apiRequest(
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3,
  cacheSeconds: number = 300
): Promise<any> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await cachedFetch(url, options, cacheSeconds, true);
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on client errors (4xx)
      if (error instanceof Error && error.message.includes('4')) {
        throw error;
      }
      
      // Don't retry on last attempt
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff with jitter
      const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
      const jitter = Math.random() * 500;
      await new Promise(resolve => setTimeout(resolve, delay + jitter));
    }
  }
  
  throw lastError!;
}

// Debounced API request to prevent excessive calls
export function debouncedApiRequest(
  fn: (...args: any[]) => Promise<any>,
  delay: number = 500
): (...args: any[]) => Promise<any> {
  let timeoutId: NodeJS.Timeout | null = null;
  let resolvePromise: ((value: any) => void) | null = null;
  let rejectPromise: ((reason: any) => void) | null = null;
  
  return (...args: any[]): Promise<any> => {
    return new Promise((resolve, reject) => {
      // Clear existing timeout
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      // Store promise resolvers
      resolvePromise = resolve;
      rejectPromise = reject;
      
      // Set new timeout
      timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args);
          resolvePromise?.(result);
        } catch (error) {
          rejectPromise?.(error);
        }
      }, delay);
    });
  };
}

// Batch API requests to reduce network calls
export class RequestBatcher {
  private batches = new Map<string, {
    requests: Array<{ args: any[]; resolve: Function; reject: Function }>;
    timeoutId: NodeJS.Timeout;
  }>();
  
  private batchDelay = 100; // ms
  
  batch<T>(
    batchKey: string,
    fn: (batchedArgs: any[][]) => Promise<T[]>,
    ...args: any[]
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      let batch = this.batches.get(batchKey);
      
      if (!batch) {
        batch = {
          requests: [],
          timeoutId: setTimeout(() => this.executeBatch(batchKey, fn), this.batchDelay),
        };
        this.batches.set(batchKey, batch);
      }
      
      batch.requests.push({ args, resolve, reject });
    });
  }
  
  private async executeBatch<T>(
    batchKey: string,
    fn: (batchedArgs: any[][]) => Promise<T[]>
  ): Promise<void> {
    const batch = this.batches.get(batchKey);
    if (!batch) return;
    
    this.batches.delete(batchKey);
    
    try {
      const batchedArgs = batch.requests.map(req => req.args);
      const results = await fn(batchedArgs);
      
      batch.requests.forEach((req, index) => {
        req.resolve(results[index]);
      });
    } catch (error) {
      batch.requests.forEach(req => {
        req.reject(error);
      });
    }
  }
}

// Global request batcher instance
export const requestBatcher = new RequestBatcher();

// Cache utilities
export const cacheUtils = {
  get: (key: string) => cache.get(key),
  set: (key: string, data: any, ttlSeconds: number = 300) => cache.set(key, data, ttlSeconds),
  clear: () => cache.clear(),
  has: (key: string) => cache.has(key),
  delete: (key: string) => cache.delete(key),
  size: () => cache.size(),
};

export default cache;