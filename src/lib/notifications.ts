import { database } from './firebase';
import { ref, push, onValue, update, get, remove, DataSnapshot } from 'firebase/database';
import { playNotificationSound, showBrowserNotification } from './pushNotifications';

export enum NotificationType {
  MESSAGE = 'message',
  SOLUTION_REPLY = 'solution_reply',
  POST_INTERACTION = 'post_interaction',
  SOLUTION_ACCEPTED = 'solution_accepted',
  MENTION = 'mention',
  REPLY = 'reply',
  LIKE = 'like',
  FOLLOW = 'follow',
  SOLUTION = 'solution',
  VOTE = 'vote',
  SYSTEM = 'system',
  STREAK_REMINDER = 'streak_reminder',
  STREAK_MILESTONE = 'streak_milestone',
  STREAK_WARNING = 'streak_warning',
  BADGE_EARNED = 'badge_earned',
  COLLABORATION_ACCEPTED = 'collaboration_accepted'
}

export interface Notification {
  id: string;
  type: NotificationType;
  userId: string;
  title: string;
  message: string;
  fromUserId?: string;
  fromUserName?: string;
  fromUserAvatar?: string;
  postId?: string;
  conversationId?: string;
  solutionId?: string;
  isRead: boolean;
  timestamp: number;
  actionUrl?: string;
}

// Create notification
export const createNotification = async (
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  fromUserId?: string,
  fromUserName?: string,
  fromUserAvatar?: string,
  postId?: string,
  conversationId?: string,
  solutionId?: string,
  actionUrl?: string
): Promise<void> => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const newNotificationRef = push(notificationsRef);
    
    // Build notification object, filtering out undefined values
    const notificationData: any = {
      id: newNotificationRef.key || '',
      type,
      userId,
      title,
      message,
      isRead: false,
      timestamp: Date.now()
    };

    // Only add optional fields if they have values
    if (fromUserId !== undefined) notificationData.fromUserId = fromUserId;
    if (fromUserName !== undefined) notificationData.fromUserName = fromUserName;
    if (fromUserAvatar !== undefined) notificationData.fromUserAvatar = fromUserAvatar;
    if (postId !== undefined) notificationData.postId = postId;
    if (conversationId !== undefined) notificationData.conversationId = conversationId;
    if (solutionId !== undefined) notificationData.solutionId = solutionId;
    if (actionUrl !== undefined) notificationData.actionUrl = actionUrl;

    // Use update() on the ref we already created, NOT push() again
    // push() a second time would create a different key, causing ID mismatch
    await update(newNotificationRef, notificationData);
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Listen to user's notifications in real-time
export const listenToNotifications = (
  userId: string,
  callback: (notifications: Notification[]) => void
): (() => void) => {
  const notificationsRef = ref(database, `notifications/${userId}`);
  let previousNotificationIds = new Set<string>();
  
  const unsubscribe = onValue(notificationsRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      const notifications: Notification[] = [];
      const currentNotificationIds = new Set<string>();
      
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const notification = childSnapshot.val();
        notifications.push(notification);
        currentNotificationIds.add(notification.id);
      });
      
      // Check for new unread notifications by comparing IDs
      const newNotifications = notifications.filter(n => 
        !n.isRead && !previousNotificationIds.has(n.id)
      );
      
      // Show browser notification and play sound for each new notification
      newNotifications.forEach(notification => {
        console.log('New notification detected:', notification.type, notification.message);
        showBrowserNotification(
          notification.title || 'New Notification',
          notification.message,
          notification.fromUserAvatar,
          notification.actionUrl
        );
      });
      
      previousNotificationIds = currentNotificationIds;
      callback(notifications.sort((a, b) => b.timestamp - a.timestamp));
    } else {
      callback([]);
    }
  });

  return unsubscribe;
};

// Mark notification as read
export const markNotificationAsRead = async (
  userId: string,
  notificationId: string
): Promise<void> => {
  try {
    await update(ref(database, `notifications/${userId}/${notificationId}`), {
      isRead: true
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (snapshot.exists()) {
      const updates: { [key: string]: boolean } = {};
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        updates[`${childSnapshot.key}/isRead`] = true;
      });
      
      if (Object.keys(updates).length > 0) {
        await update(notificationsRef, updates);
      }
    }
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

// Delete notification
export const deleteNotification = async (
  userId: string,
  notificationId: string
): Promise<void> => {
  try {
    await remove(ref(database, `notifications/${userId}/${notificationId}`));
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

// Get unread count
export const getUnreadCount = async (userId: string): Promise<number> => {
  try {
    const notificationsRef = ref(database, `notifications/${userId}`);
    const snapshot = await get(notificationsRef);
    
    if (snapshot.exists()) {
      let count = 0;
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const notification = childSnapshot.val();
        if (!notification.isRead) {
          count++;
        }
      });
      return count;
    }
    return 0;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

// Listen to unread count in real-time
export const listenToUnreadCount = (
  userId: string,
  callback: (count: number) => void
): (() => void) => {
  const notificationsRef = ref(database, `notifications/${userId}`);
  
  const unsubscribe = onValue(notificationsRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      let count = 0;
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const notification = childSnapshot.val();
        if (!notification.isRead) {
          count++;
        }
      });
      callback(count);
    } else {
      callback(0);
    }
  });

  return unsubscribe;
};
