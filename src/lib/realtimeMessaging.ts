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
    console.log('Checking for existing conversation between:', userId1, 'and', userId2);
    // Check if conversation already exists
    const conversationsRef = ref(database, 'conversations');
    const snapshot = await get(conversationsRef);
    
    if (snapshot.exists()) {
      const conversations = snapshot.val();
      for (const convId in conversations) {
        const conv = conversations[convId];
        const participants = Object.keys(conv.participants || {});
        if (participants.includes(userId1) && participants.includes(userId2) && participants.length === 2) {
          console.log('Found existing conversation:', convId);
          return convId;
        }
      }
    }

    console.log('Creating new conversation between:', userId1, 'and', userId2);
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

    console.log('Created new conversation with ID:', conversationId);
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
    
    const message: Message = {
      id: newMessageRef.key,
      senderId,
      senderName,
      senderAvatar,
      text,
      timestamp: Date.now(),
      isRead: false
    };

    // Only add imageUrl if it has a value (Firebase doesn't accept undefined)
    if (imageUrl) {
      message.imageUrl = imageUrl;
    }

    // Set the message at the specific reference (not push again)
    await Promise.all([
      update(newMessageRef, message),
      update(ref(database, `conversations/${conversationId}`), {
        lastMessage: text || 'Image',
        lastMessageTime: Date.now()
      })
    ]);

    console.log('Message sent successfully to conversation:', conversationId);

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
          `/messages?conversationId=${conversationId}`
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
  console.log('Starting to listen to messages for conversation:', conversationId);
  const messagesRef = ref(database, `conversations/${conversationId}/messages`);
  
  const unsubscribe = onValue(messagesRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      const messages: Message[] = [];
      snapshot.forEach((childSnapshot: DataSnapshot) => {
        const msg = childSnapshot.val();
        // Ensure the message has an ID
        if (!msg.id && childSnapshot.key) {
          msg.id = childSnapshot.key;
        }
        messages.push(msg);
      });
      console.log('Received messages from Firebase:', messages.length);
      callback(messages.sort((a, b) => a.timestamp - b.timestamp));
    } else {
      console.log('No messages found in conversation:', conversationId);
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
  console.log('Starting to listen to conversations for user:', userId);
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
      console.log('Received conversations from Firebase:', conversations.length);
      callback(conversations.sort((a, b) => b.lastMessageTime - a.lastMessageTime));
    } else {
      console.log('No conversations found for user:', userId);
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
