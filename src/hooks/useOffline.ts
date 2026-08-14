import { useState, useEffect, useRef } from 'react';

const checkConnectivity = async (): Promise<boolean> => {
  try {
    // Try to fetch a small resource with a timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Use a reliable CDN endpoint for connectivity check
    const response = await fetch('https://www.google.com/favicon.ico', {
      method: 'HEAD',
      mode: 'no-cors',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return true;
  } catch (error) {
    // If fetch fails, try a backup endpoint
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      await fetch('https://cloudflare.com/cdn-cgi/trace', {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return true;
    } catch {
      return false;
    }
  }
};

export const useOffline = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCheckingRef = useRef(false);

  const performConnectivityCheck = async () => {
    if (isCheckingRef.current) return;
    isCheckingRef.current = true;
    
    const isConnected = await checkConnectivity();
    setIsOffline(!isConnected);
    isCheckingRef.current = false;
  };

  useEffect(() => {
    // Initial check
    performConnectivityCheck();

    // Set up periodic connectivity checks (every 30 seconds)
    checkIntervalRef.current = setInterval(() => {
      performConnectivityCheck();
    }, 30000);

    const handleOnline = () => {
      // When browser reports online, verify with actual check
      performConnectivityCheck();
    };
    
    const handleOffline = () => {
      // When browser reports offline, trust it immediately
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOffline;
};
