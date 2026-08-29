// Modern web notification system for NexusMind.
// This uses the browser Notification API and a service worker so it behaves
// much closer to native platform notifications while remaining lightweight.

const DEFAULT_ICON = '/favicon.ico';

const toSafeUrl = (actionUrl?: string): string | undefined => {
  if (!actionUrl) return undefined;

  if (/^https?:\/\//i.test(actionUrl)) {
    return actionUrl;
  }

  const normalized = actionUrl.startsWith('/') ? actionUrl : `/${actionUrl}`;
  return normalized;
};

export const registerNotificationServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/notification-sw.js', { scope: '/' });
    console.log('Notification service worker registered successfully', registration.scope);
    return registration;
  } catch (error) {
    console.error('Failed to register notification service worker:', error);
    return null;
  }
};

export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return null;
    }

    if (Notification.permission === 'granted') {
      return 'granted';
    }

    if (Notification.permission === 'denied') {
      console.log('Notification permission denied by browser settings');
      return null;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted');
      return 'granted';
    }

    console.log('Notification permission denied');
    return null;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

export const showBrowserNotification = async (title: string, body: string, icon?: string, actionUrl?: string) => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return;
  }

  const normalizedUrl = toSafeUrl(actionUrl);

  const showNotification = async () => {
    try {
      // Try to use Service Worker for notifications with actions
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.showNotification(title || 'NexusMind', {
            body: body || 'You have a new update.',
            icon: icon || DEFAULT_ICON,
            badge: icon || DEFAULT_ICON,
            tag: `nexusmind-${Date.now()}`,
            requireInteraction: true,
            actions: normalizedUrl ? [{ action: 'open', title: 'Open' }] : [],
            vibrate: [80, 40, 80],
            data: { actionUrl: normalizedUrl }
          } as NotificationOptions);
          playNotificationSound();
          return;
        }
      }

      // Fallback to regular Notification constructor without actions
      const notification = new Notification(title || 'NexusMind', {
        body: body || 'You have a new update.',
        icon: icon || DEFAULT_ICON,
        badge: icon || DEFAULT_ICON,
        tag: `nexusmind-${Date.now()}`,
        requireInteraction: true,
        vibrate: [80, 40, 80],
      } as NotificationOptions);

      playNotificationSound();

      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        if (normalizedUrl) {
          window.location.href = normalizedUrl;
        }
        notification.close();
      };

      setTimeout(() => {
        notification.close();
      }, 8000);
    } catch (error) {
      console.error('Error creating browser notification:', error);
    }
  };

  if (Notification.permission === 'granted') {
    await showNotification();
    return;
  }

  if (Notification.permission === 'default') {
    const permission = await requestNotificationPermission();
    if (permission === 'granted') {
      await showNotification();
    }
    return;
  }

  console.log('Notification permission denied; skipping browser alert');
};

export const playNotificationSound = () => {
  try {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtor) {
      return;
    }

    const audioContext = new AudioCtor();
    if (audioContext.state === 'suspended') {
      void audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(740, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime + 0.08);
    oscillator.frequency.setValueAtTime(1040, audioContext.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.18, audioContext.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.38);
  } catch (error) {
    console.log('Error playing notification sound:', error);
  }
};

export const areNotificationsSupported = (): boolean => {
  return 'Notification' in window && 'serviceWorker' in navigator;
};

export const getNotificationPermission = (): NotificationPermission => {
  if ('Notification' in window) {
    return Notification.permission;
  }
  return 'denied';
};