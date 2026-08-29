import { database } from './firebase';
import { ref, push, onValue, update, get, DataSnapshot } from 'firebase/database';
import { createNotification, NotificationType } from './notifications';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  imageUrl?: string;
  timestamp: number;
  isRead: boolean;
  deleted?: boolean;
  edited?: boolean;
  editedAt?: number;
}

export interface Conversation {
  id: string;
  participants: {
    [userId: string]: {
      name: string;
      avatar: string;
    };
  };
  lastMessage: string;
  lastMessageTime: number;
  createdAt: number;
}

// Create or get conversation between two users
export const getOrCreateConversation = async (
  userId1: string,
  userId2: string,
  user1Name: string,
  user1Avatar: string,
  user2Name: string,
  user2Avatar: string
): Promise<string> => {
  try {
    // Check if conversation already exists
    const conversationsRef = ref(database, 'conversations');
    const snapshot = await get(conversationsRef);
    
    if (snapshot.exists()) {
      const conversations = snapshot.val();
      for (const convId in conversations) {
        const conv = conversations[convId];
        const participants = Object.keys(conv.participants || {});
        if (participants.includes(userId1) && participants.includes(userId2) && participants.length === 2) {
          return convId;
        }
      }
    }

    // Create new conversation
    const newConversationRef = push(conversationsRef);
    const conversationId = newConversationRef.key;
    
    if (!conversationId) throw new Error('Failed to create conversation');

    await update(newConversationRef, {
      participants: {
        [userId1]: { name: user1Name, avatar: user1Avatar },
        [userId2]: { name: user2Name, avatar: user2Avatar }
      },
      lastMessage: '',
      lastMessageTime: Date.now(),
      createdAt: Date.now()
    });

    return conversationId;
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
};

// Send message
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  senderName: string,
  senderAvatar: string,
  text: string,
  imageUrl?: string,
  recipientId?: string
): Promise<void> => {
  try {
    const messagesRef = ref(database, `conversations/${conversationId}/messages`);
    const newMessageRef = push(messagesRef);
    
    if (!newMessageRef.key) throw new Error('Failed to create message reference');
    
    const timestamp = Date.now(); // Ensure consistent timestamp
    const message: Message = {
      id: newMessageRef.key,
      senderId,
      senderName,
      senderAvatar,
      text,
      timestamp,
      isRead: false
    };

    // Only add imageUrl if it has a value (Firebase doesn't accept undefined)
    if (imageUrl) {
      message.imageUrl = imageUrl;
    }

    console.log('Storing message to Firebase at path:', `conversations/${conversationId}/messages/${newMessageRef.key}`, 'Timestamp:', message.timestamp);

    // Set the message at the specific reference (not push again)
    await Promise.all([
      update(newMessageRef, message),
      update(ref(database, `conversations/${conversationId}`), {
        lastMessage: text || 'Image',
        lastMessageTime: timestamp // Ensure consistent timestamp
      })
    ]);

    console.log('Message sent successfully to conversation:', conversationId, 'Message ID:', newMessageRef.key, 'Timestamp:', message.timestamp);

    // Create notification for recipient if recipientId is provided
    if (recipientId && recipientId !== senderId) {
      try {
        await createNotification(
          recipientId,
          NotificationType.MESSAGE,
          'New Message',
          `${senderName} sent you a message: ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}`,
          senderId,
          senderName,
          senderAvatar,
          undefined, // postId
          conversationId,
          undefined, // solutionId
          `/messages?userId=${senderId}`
        );
        console.log('Message notification created for recipient:', recipientId);
      } catch (notificationError) {
        console.error('Error creating message notification:', notificationError);
        // Don't throw - message was sent successfully even if notification fails
      }
    }
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Listen to messages in real-time
export const listenToMessages = (
  conversationId: string,
  callback: (messages: Message[]) => void
): (() => void) => {
  const messagesRef = ref(database, `conversations/${conversationId}/messages`);
  
  console.log('Setting up message listener for conversation:', conversationId);
  
  const unsubscribe = onValue(messagesRef, (snapshot: DataSnapshot) => {
    console.log('Message listener triggered for conversation:', conversationId, 'Snapshot exists:', snapshot.exists());
    
    if (snapshot.exists()) {
      const messages: Message[] = [];
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        messages.push(childSnapshot.val());
      });
      console.log('Messages received from Firebase:', messages.length);
      callback(messages.sort((a, b) => a.timestamp - b.timestamp));
    } else {
      console.log('No messages in Firebase for conversation:', conversationId);
      callback([]);
    }
  });

  return unsubscribe;
};

// Listen to user's conversations
export const listenToConversations = (
  userId: string,
  callback: (conversations: Conversation[]) => void
): (() => void) => {
  const conversationsRef = ref(database, 'conversations');
  
  const unsubscribe = onValue(conversationsRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      const conversations: Conversation[] = [];
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const conv = childSnapshot.val();
        if (conv.participants && conv.participants[userId]) {
          conversations.push({ id: childSnapshot.key, ...conv });
        }
      });
      callback(conversations.sort((a, b) => b.lastMessageTime - a.lastMessageTime));
    } else {
      callback([]);
    }
  });

  return unsubscribe;
};

// Mark messages as read
export const markMessagesAsRead = async (
  conversationId: string,
  userId: string
): Promise<void> => {
  try {
    const messagesRef = ref(database, `conversations/${conversationId}/messages`);
    const snapshot = await get(messagesRef);
    
    if (snapshot.exists()) {
      const updates: { [key: string]: boolean } = {};
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const message = childSnapshot.val();
        if (message.senderId !== userId && !message.isRead) {
          updates[`${childSnapshot.key}/isRead`] = true;
        }
      });
      
      if (Object.keys(updates).length > 0) {
        await update(messagesRef, updates);
      }
    }
  } catch (error) {
    console.error('Error marking messages as read:', error);
    throw error;
  }
};

// Delete message
export const deleteMessage = async (
  conversationId: string,
  messageId: string,
  userId: string
): Promise<void> => {
  try {
    const messageRef = ref(database, `conversations/${conversationId}/messages/${messageId}`);
    const snapshot = await get(messageRef);
    
    if (!snapshot.exists()) {
      throw new Error('Message not found');
    }
    
    const message = snapshot.val();
    
    // Check if user is the sender
    if (message.senderId !== userId) {
      throw new Error('You can only delete your own messages');
    }
    
    // Soft delete by marking as deleted
    await update(messageRef, { deleted: true });
    
    console.log('Message deleted successfully:', messageId);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// Edit message
export const editMessage = async (
  conversationId: string,
  messageId: string,
  userId: string,
  newText: string
): Promise<void> => {
  try {
    const messageRef = ref(database, `conversations/${conversationId}/messages/${messageId}`);
    const snapshot = await get(messageRef);
    
    if (!snapshot.exists()) {
      throw new Error('Message not found');
    }
    
    const message = snapshot.val();
    
    // Check if user is the sender
    if (message.senderId !== userId) {
      throw new Error('You can only edit your own messages');
    }
    
    // Update message text and mark as edited
    await update(messageRef, {
      text: newText,
      edited: true,
      editedAt: Date.now()
    });
    
    console.log('Message edited successfully:', messageId);
  } catch (error) {
    console.error('Error editing message:', error);
    throw error;
  }
};

// Set user online status
export const setUserOnlineStatus = async (
  userId: string,
  isOnline: boolean
): Promise<void> => {
  try {
    const userStatusRef = ref(database, `userStatus/${userId}`);
    await update(userStatusRef, {
      online: isOnline,
      lastSeen: Date.now()
    });
  } catch (error) {
    console.error('Error setting user online status:', error);
    throw error;
  }
};

// Listen to user online status
export const listenToUserStatus = (
  userId: string,
  callback: (status: { online: boolean; lastSeen: number }) => void
): (() => void) => {
  const userStatusRef = ref(database, `userStatus/${userId}`);
  
  const unsubscribe = onValue(userStatusRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      callback({ online: false, lastSeen: Date.now() });
    }
  });
  
  return unsubscribe;
};
