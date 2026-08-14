// Simple push notification system for MVP using browser notifications
// This provides immediate sound notifications without complex FCM setup

// Request notification permission
export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return null;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted');
      
      // For MVP, we'll just use browser notifications without FCM token
      // This enables sound notifications immediately
      return 'granted';
    } else {
      console.log('Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

// Show a browser notification with sound
export const showBrowserNotification = (title: string, body: string, icon?: string, actionUrl?: string) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body: body,
      icon: icon || '/favicon.ico',
      badge: '/favicon.ico',
      requireInteraction: true,
      tag: Date.now().toString()
    });
    
    // Play notification sound
    playNotificationSound();
    
    // Handle notification click
    notification.onclick = () => {
      window.focus();
      notification.close();
      if (actionUrl) {
        window.location.href = actionUrl;
      }
    };
    
    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);
  }
};

// Play notification sound using Web Audio API (generates a simple chime sound)
export const playNotificationSound = () => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create a simple notification chime
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Set frequency for a pleasant chime
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A5
    oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.1); // Drop to A4
    
    // Set volume envelope
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    // Play the sound
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
    
  } catch (error) {
    console.log('Error playing notification sound:', error);
    // Fallback: try to use audio file if available
    try {
      const audio = new Audio('/notification-sound.mp3');
      audio.play().catch(() => {});
    } catch (e) {
      console.log('Audio file fallback also failed');
    }
  }
};

// Check if notifications are supported
export const areNotificationsSupported = (): boolean => {
  return 'Notification' in window;
};

// Check notification permission status
export const getNotificationPermission = (): NotificationPermission => {
  if ('Notification' in window) {
    return Notification.permission;
  }
  return 'denied';
};