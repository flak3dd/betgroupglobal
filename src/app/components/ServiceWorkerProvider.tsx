'use client';

import { useEffect } from 'react';
import { useServiceWorker, useNetworkStatus } from '../../hooks/useServiceWorker';

interface ServiceWorkerProviderProps {
  children: React.ReactNode;
}

export default function ServiceWorkerProvider({ children }: ServiceWorkerProviderProps) {
  const {
    isSupported,
    isRegistered,
    updateAvailable,
    offlineReady,
    updateServiceWorker
  } = useServiceWorker();
  
  const isOnline = useNetworkStatus();

  useEffect(() => {
    // Show offline ready notification
    if (offlineReady) {
      console.log('🚀 App is ready for offline use!');
      
      // Optional: Show a toast notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('BetGroupGlobal is ready for offline use!', {
          icon: '/file.svg',
          badge: '/file.svg',
          tag: 'offline-ready'
        });
      }
    }
  }, [offlineReady]);

  useEffect(() => {
    // Handle network status changes
    if (!isOnline) {
      console.log('📱 App is now in offline mode');
    } else {
      console.log('🌐 App is back online');
    }
  }, [isOnline]);

  // Optional: Add update notification UI
  const UpdateNotification = () => {
    if (!updateAvailable) return null;

    return (
      <div className="fixed bottom-4 right-4 z-50 bg-primary-500 text-white p-4 rounded-lg shadow-lg max-w-sm">
        <div className="flex items-center space-x-3">
          <div className="flex-1">
            <p className="font-medium">Update Available</p>
            <p className="text-sm opacity-90">A new version is ready to install</p>
          </div>
          <button
            onClick={updateServiceWorker}
            className="bg-white text-primary-500 px-3 py-1 rounded text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            Update
          </button>
        </div>
      </div>
    );
  };

  // Optional: Add offline indicator
  const OfflineIndicator = () => {
    if (isOnline) return null;

    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-black text-center py-2 text-sm font-medium">
        📱 You're offline. Some features may be limited.
      </div>
    );
  };

  return (
    <>
      {children}
      <UpdateNotification />
      <OfflineIndicator />
    </>
  );
}