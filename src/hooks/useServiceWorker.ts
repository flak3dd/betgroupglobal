'use client';

import { useEffect, useState } from 'react';

interface ServiceWorkerState {
  isSupported: boolean;
  isRegistered: boolean;
  isControlled: boolean;
  updateAvailable: boolean;
  offlineReady: boolean;
}

export function useServiceWorker() {
  const [state, setState] = useState<ServiceWorkerState>({
    isSupported: false,
    isRegistered: false,
    isControlled: false,
    updateAvailable: false,
    offlineReady: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check for service worker support
    const isSupported = 'serviceWorker' in navigator;
    setState(prev => ({ ...prev, isSupported }));

    if (!isSupported) {
      console.warn('Service Workers are not supported in this browser');
      return;
    }

    // Register service worker
    registerServiceWorker();
  }, []);

  const registerServiceWorker = async () => {
    try {
      console.log('[SW Hook] Registering service worker...');
      
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'imports' // Cache the SW file but check for updates
      });

      console.log('[SW Hook] Service worker registered successfully');
      
      setState(prev => ({ 
        ...prev, 
        isRegistered: true,
        isControlled: !!navigator.serviceWorker.controller
      }));

      // Check for updates
      registration.addEventListener('updatefound', () => {
        console.log('[SW Hook] Service worker update found');
        
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // Update available
              console.log('[SW Hook] Update available');
              setState(prev => ({ ...prev, updateAvailable: true }));
              
              // Optionally notify user about update
              if (window.confirm('New version available! Refresh to update?')) {
                window.location.reload();
              }
            } else {
              // App is cached and ready for offline use
              console.log('[SW Hook] App ready for offline use');
              setState(prev => ({ ...prev, offlineReady: true }));
            }
          }
        });
      });

      // Listen for controlling service worker changes
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[SW Hook] Service worker controller changed');
        setState(prev => ({ ...prev, isControlled: true }));
        
        // App has been updated and is now controlled by new service worker
        if (state.updateAvailable) {
          window.location.reload();
        }
      });

      // Check for existing registration and update
      if (registration.waiting) {
        console.log('[SW Hook] Service worker waiting to activate');
        setState(prev => ({ ...prev, updateAvailable: true }));
      }

      // Check for updates periodically (every 24 hours)
      setInterval(() => {
        registration.update().catch(error => {
          console.warn('[SW Hook] Failed to check for updates:', error);
        });
      }, 24 * 60 * 60 * 1000);

    } catch (error) {
      console.error('[SW Hook] Service worker registration failed:', error);
    }
  };

  const updateServiceWorker = () => {
    if (!navigator.serviceWorker.controller) return;

    navigator.serviceWorker.getRegistration().then(registration => {
      if (registration?.waiting) {
        // Tell the waiting service worker to skip waiting and become active
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    });
  };

  const unregisterServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.unregister();
        console.log('[SW Hook] Service worker unregistered');
        setState(prev => ({ 
          ...prev, 
          isRegistered: false, 
          isControlled: false,
          updateAvailable: false,
          offlineReady: false
        }));
      }
    } catch (error) {
      console.error('[SW Hook] Failed to unregister service worker:', error);
    }
  };

  return {
    ...state,
    updateServiceWorker,
    unregisterServiceWorker,
  };
}

// Utility hook for checking online/offline status
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      console.log('[Network] Back online');
      setIsOnline(true);
    };

    const handleOffline = () => {
      console.log('[Network] Gone offline');
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}