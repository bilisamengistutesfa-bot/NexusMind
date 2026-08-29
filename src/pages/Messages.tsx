
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, Message, Conversation } from '../types';
import { userApi } from '../lib/backendApi';
import { 
  getOrCreateConversation, 
  sendMessage, 
  listenToMessages, 
  listenToConversations,
  markMessagesAsRead,
  deleteMessage,
  editMessage,
  setUserOnlineStatus as setUserOnlineStatusFirebase,
  listenToUserStatus
} from '../lib/realtimeMessaging';

interface MessagesProps {
  user: User;
}

const Messages: React.FC<MessagesProps> = ({ user }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [firebaseConversationId, setFirebaseConversationId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [userOnlineStatus, setUserOnlineStatusState] = useState<{ [userId: string]: { online: boolean; lastSeen: number } }>({});
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevChatRef = useRef<string | null>(null);

  // Set user online status when component mounts
  useEffect(() => {
    setUserOnlineStatusFirebase(user.id, true);
    
    // Set user offline when component unmounts
    return () => {
      setUserOnlineStatusFirebase(user.id, false);
    };
  }, [user.id]);

  // Initialize real-time conversations from Firebase
  useEffect(() => {
    console.log('Initializing Firebase conversations for user:', user.id);
    setLoadingConversations(true);
    const unsubscribe = listenToConversations(user.id, (firebaseConversations) => {
      console.log('Firebase conversations received:', firebaseConversations.length);
      const transformedConversations: Conversation[] = firebaseConversations.map(conv => {
        // Try to load stored messages for this conversation
        const storedConv = loadConversationFromStorage(conv.id);
        
        const participants = Object.keys(conv.participants || {}).map(userId => ({
          id: userId,
          name: conv.participants[userId].name,
          username: conv.participants[userId].name.toLowerCase().replace(/\s/g, ''),
          email: '',
          avatar: conv.participants[userId].avatar,
          reputation: 0
        }));

        return {
          id: conv.id,
          participants,
          messages: storedConv?.messages ? sortMessagesChronologically(storedConv.messages) : [], // Load from storage and sort
          lastMessage: conv.lastMessage || 'No messages yet',
          time: formatTime(conv.lastMessageTime),
          timestamp: conv.lastMessageTime
        };
      });

      setLoadingConversations(false);

      // Check if userId parameter is present (from public profile message button)
      const targetUserId = searchParams.get('userId');
      const targetUserName = searchParams.get('name');
      const targetUserAvatar = searchParams.get('avatar');
      const targetUsername = searchParams.get('username');

      // If userId parameter is present, fetch real user data and create conversation
      if (targetUserId) {
        const fetchTargetUser = async () => {
          try {
            const targetUserData = await userApi.getUser(targetUserId);
            
            // Use Firebase UID for Firebase operations (conversations, notifications)
            // The backend returns firebaseUid separately from the MongoDB _id
            const targetFirebaseUid = (targetUserData as any).firebaseUid || targetUserId;
            
            // Create Firebase conversation immediately using Firebase UIDs
            const firebaseConvId = await getOrCreateConversation(
              user.id,
              targetFirebaseUid,
              user.name,
              user.avatar,
              targetUserData.name || targetUserName || 'New Contact',
              targetUserData.avatar || targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100'
            );
            
            const newConv: Conversation = {
              id: firebaseConvId, // Use Firebase conversation ID
              participants: [
                {
                  id: targetFirebaseUid,
                  name: targetUserData.name || targetUserName || 'New Contact',
                  username: targetUserData.username || targetUsername || 'newcontact',
                  email: (targetUserData as any).email || '',
                  avatar: targetUserData.avatar || targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100',
                  reputation: targetUserData.reputation || 0
                },
                user
              ],
              messages: (() => {
                const storedConv = loadConversationFromStorage(firebaseConvId);
                return storedConv?.messages ? sortMessagesChronologically(storedConv.messages) : [];
              })(), // Load from storage and sort
              lastMessage: 'Start a conversation',
              time: 'Just now',
              timestamp: Date.now()
            };
            console.log('Created new conversation with Firebase ID:', firebaseConvId, 'User avatar:', newConv.participants[0].avatar);
            setConversations([newConv, ...transformedConversations]);
            setSelectedChat(newConv.id);
            setFirebaseConversationId(firebaseConvId); // Set Firebase conversation ID immediately
          } catch (error) {
            console.error('Error fetching target user:', error);
            // Fallback to URL parameters if fetch fails
            const newConv: Conversation = {
              id: `new-conv-${Date.now()}`,
              participants: [
                {
                  id: targetUserId,
                  name: targetUserName || 'New Contact',
                  username: targetUsername || 'newcontact',
                  email: '',
                  avatar: targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100',
                  reputation: 0
                },
                user
              ],
              messages: [], // New conversation starts empty
              lastMessage: 'Start a conversation',
              time: 'Just now',
              timestamp: Date.now()
            };
            setConversations([newConv, ...transformedConversations]);
            setSelectedChat(newConv.id);
            setFirebaseConversationId(null); // Will be set when message is sent
          }
        };
        fetchTargetUser();
      } else {
        setConversations(transformedConversations);
        
        if (targetUserId) {
          const existingConv = transformedConversations.find(conv =>
            conv.participants.some(p => p.id === targetUserId)
          );
          if (existingConv) {
            setSelectedChat(existingConv.id);
            setFirebaseConversationId(existingConv.id); // Set Firebase conversation ID
          } else {
            // Fetch real user data for new conversation
            const fetchTargetUser = async () => {
              try {
                const targetUserData = await userApi.getUser(targetUserId);
                
                // Use Firebase UID for Firebase operations
                const targetFirebaseUid = (targetUserData as any).firebaseUid || targetUserId;
                
                // Create Firebase conversation immediately using Firebase UIDs
                const firebaseConvId = await getOrCreateConversation(
                  user.id,
                  targetFirebaseUid,
                  user.name,
                  user.avatar,
                  targetUserData.name || targetUserName || 'New Contact',
                  targetUserData.avatar || targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100'
                );
                
                const newConv: Conversation = {
                  id: firebaseConvId, // Use Firebase conversation ID
                  participants: [
                    {
                      id: targetFirebaseUid,
                      name: targetUserData.name || targetUserName || 'New Contact',
                      username: targetUserData.username || targetUsername || 'newcontact',
                      email: (targetUserData as any).email || '',
                      avatar: targetUserData.avatar || targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100',
                      reputation: targetUserData.reputation || 0
                    },
                    user
                  ],
                  messages: [], // New conversation starts empty
                  lastMessage: 'Start a conversation',
                  time: 'Just now',
                  timestamp: Date.now()
                };
                setConversations([newConv, ...transformedConversations]);
                setSelectedChat(newConv.id);
                setFirebaseConversationId(firebaseConvId); // Set Firebase conversation ID immediately
              } catch (error) {
                console.error('Error fetching target user:', error);
                // Fallback to URL parameters if fetch fails
                const newConv: Conversation = {
                  id: `new-conv-${Date.now()}`,
                  participants: [
                    {
                      id: targetUserId,
                      name: targetUserName || 'New Contact',
                      username: targetUsername || 'newcontact',
                      email: '',
                      avatar: targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100',
                      reputation: 0
                    },
                    user
                  ],
                  messages: [], // New conversation starts empty
                  lastMessage: 'Start a conversation',
                  time: 'Just now',
                  timestamp: Date.now()
                };
                setConversations([newConv, ...transformedConversations]);
                setSelectedChat(newConv.id);
                setFirebaseConversationId(null); // Will be set when message is sent
              }
            };
            fetchTargetUser();
          }
        } else if (transformedConversations.length > 0 && window.innerWidth >= 768 && !selectedChat) {
          setSelectedChat(transformedConversations[0].id);
          setFirebaseConversationId(transformedConversations[0].id); // Set Firebase conversation ID
        }
      }
    });

    return () => unsubscribe();
  }, [user.id, searchParams]);

  // Load real-time messages when conversation is selected
  useEffect(() => {
    if (!selectedChat) return;

    setLoadingMessages(true);
    
    // First load from localStorage for immediate display
    const storedConversation = loadConversationFromStorage(selectedChat);
    if (storedConversation && storedConversation.messages) {
      // Sort messages chronologically when loading from storage
      const sortedMessages = sortMessagesChronologically(storedConversation.messages);
      setConversations(prev => prev.map(conv => {
        if (conv.id === selectedChat) {
          return {
            ...conv,
            messages: sortedMessages
          };
        }
        return conv;
      }));
    }

    // Use Firebase conversation ID if available, otherwise use selected chat ID
    const conversationToListen = firebaseConversationId || selectedChat;
    
    const unsubscribe = listenToMessages(conversationToListen, (firebaseMessages) => {
      console.log('Firebase messages received for conversation:', conversationToListen, 'Count:', firebaseMessages.length);
      
      // Auto-mark unread messages from the other user as read in Firebase
      const hasUnreadFromOther = firebaseMessages.some(msg => msg.senderId !== user.id && !msg.isRead);
      if (hasUnreadFromOther) {
        markMessagesAsRead(conversationToListen, user.id).catch(err =>
          console.error('Error marking messages as read:', err)
        );
      }

      const transformedMessages: Message[] = firebaseMessages
        .filter(msg => !msg.deleted) // Filter out deleted messages
        .map(msg => ({
          id: msg.id,
          senderId: msg.senderId,
          text: msg.text,
          timestamp: msg.timestamp,
          imageUrl: msg.imageUrl,
          deleted: msg.deleted,
          edited: msg.edited,
          editedAt: msg.editedAt,
          status: 'sent' as const // Firebase messages are already sent
        }));

      setConversations(prev => {
        const localConv = prev.find(c => c.id === selectedChat);
        const localMessages = localConv?.messages || [];
        
        // Match pending messages: keep only those not yet reflected in Firebase
        const pendingMessages = localMessages.filter(pendingMsg => {
          if (pendingMsg.status !== 'pending' && pendingMsg.status !== 'failed') return false;
          
          // Check if this pending message is already confirmed in Firebase
          const isConfirmedInFirebase = transformedMessages.some(fbMsg => {
            // Direct ID match
            if (fbMsg.id === pendingMsg.id || (pendingMsg.tempId && fbMsg.id === pendingMsg.tempId)) {
              return true;
            }
            // Content + Sender + Approximate timestamp match (within 60s)
            if (
              fbMsg.senderId === pendingMsg.senderId &&
              fbMsg.text === pendingMsg.text &&
              Math.abs(fbMsg.timestamp - pendingMsg.timestamp) < 60000
            ) {
              return true;
            }
            return false;
          });
          
          return !isConfirmedInFirebase;
        });
        
        // Combine Firebase messages + remaining unconfirmed pending/failed messages
        const finalMessages = sortMessagesChronologically([...transformedMessages, ...pendingMessages]);

        // Save merged state to localStorage
        const updatedConv = {
          ...localConv,
          messages: finalMessages
        };
        saveConversationToStorage(selectedChat, updatedConv);

        console.log('Updating conversation messages. Firebase count:', transformedMessages.length, 'Final count:', finalMessages.length);
        
        return prev.map(conv => {
          if (conv.id === selectedChat) {
            return { ...conv, messages: finalMessages };
          }
          return conv;
        });
      });
      
      setLoadingMessages(false);
    });

    return () => unsubscribe();
  }, [selectedChat, firebaseConversationId, user.id]);

  // Auto-scroll to bottom when messages change or chat is switched
  useEffect(() => {
    if (messagesEndRef.current) {
      const isSwitchingChat = prevChatRef.current !== selectedChat;
      prevChatRef.current = selectedChat;
      messagesEndRef.current.scrollIntoView({ behavior: isSwitchingChat ? 'auto' : 'smooth' });
    }
  }, [conversations, selectedChat]);


  function formatTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  function formatMessageTime(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Helper function to sort messages chronologically with tiebreaker
  const sortMessagesChronologically = (messages: Message[]): Message[] => {
    return [...messages].sort((a, b) => {
      // Primary sort by timestamp
      const timeA = a.timestamp || 0;
      const timeB = b.timestamp || 0;
      if (timeA !== timeB) {
        return timeA - timeB;
      }
      // If timestamps match, pending messages should come after confirmed messages
      if (a.status === 'pending' && b.status !== 'pending') return 1;
      if (b.status === 'pending' && a.status !== 'pending') return -1;
      return (a.id || '').localeCompare(b.id || '');
    });
  };

  // LocalStorage functions for message persistence
  const saveConversationToStorage = (conversationId: string, conversationData: any) => {
    try {
      const storageKey = `nexus_conversation_${conversationId}`;
      localStorage.setItem(storageKey, JSON.stringify(conversationData));
    } catch (error) {
      console.error('Error saving conversation to storage:', error);
    }
  };

  const loadConversationFromStorage = (conversationId: string): { messages: Message[] } | null => {
    try {
      const storageKey = `nexus_conversation_${conversationId}`;
      const stored = localStorage.getItem(storageKey);
      if (!stored) return null;
      
      const parsed = JSON.parse(stored);
      // Cast messages to proper Message type to ensure status field is correctly typed
      if (parsed.messages) {
        parsed.messages = parsed.messages.map((msg: any) => ({
          ...msg,
          status: msg.status as 'pending' | 'sent' | 'delivered' | 'failed' | undefined
        }));
      }
      return parsed;
    } catch (error) {
      console.error('Error loading conversation from storage:', error);
      return null;
    }
  };

  const clearConversationFromStorage = (conversationId: string) => {
    try {
      const storageKey = `nexus_conversation_${conversationId}`;
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.error('Error clearing conversation from storage:', error);
    }
  };

  // Group conversations by time periods
  const groupConversationsByTime = (convs: Conversation[]) => {
    const groups: { [key: string]: Conversation[] } = {
      'Today': [],
      'Yesterday': [],
      'This Week': [],
      'Older': []
    };

    const now = Date.now();
    const oneDay = 86400000;
    const oneWeek = 7 * oneDay;

    convs.forEach(conv => {
      const diff = now - (conv.timestamp || 0);
      if (diff < oneDay) {
        groups['Today'].push(conv);
      } else if (diff < 2 * oneDay) {
        groups['Yesterday'].push(conv);
      } else if (diff < oneWeek) {
        groups['This Week'].push(conv);
      } else {
        groups['Older'].push(conv);
      }
    });

    return groups;
  };

  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants.find(p => p.id !== user.id) || conversation.participants[0];
  };

  // Filter conversations by search query
  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    const otherUser = getOtherParticipant(conv);
    const query = searchQuery.toLowerCase();
    return (
      otherUser.name.toLowerCase().includes(query) ||
      otherUser.username.toLowerCase().includes(query) ||
      conv.lastMessage.toLowerCase().includes(query)
    );
  });

  const selectedConversation = conversations.find(c => c.id === selectedChat);
  const otherUser = selectedConversation ? getOtherParticipant(selectedConversation) : null;

  const handleSend = async () => {
    const textToSend = messageText.trim();
    const imageToSend = selectedImage;
    if ((!textToSend && !imageToSend) || !selectedChat || isSending) return;

    console.log('Sending message - Selected chat:', selectedChat, 'Message text:', textToSend);
    
    // Immediately clear input fields for responsive, friction-free typing
    setMessageText('');
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setShowEmojiPicker(false);
    setIsSending(true);
    setSendError(null);

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const sendTimestamp = Date.now();

    const newMessage: Message = {
      id: tempId,
      tempId: tempId,
      senderId: user.id,
      text: textToSend,
      timestamp: sendTimestamp,
      imageUrl: imageToSend || undefined,
      status: 'pending' as const
    };

    // Optimistically update local state immediately with pending message
    setConversations(prev => prev.map(conv => {
      if (conv.id === selectedChat) {
        const updatedMessages = sortMessagesChronologically([...conv.messages, newMessage]);
        return { 
          ...conv, 
          messages: updatedMessages,
          lastMessage: textToSend || 'Image',
          time: 'Just now',
          timestamp: sendTimestamp
        };
      }
      return conv;
    }));

    try {
      const selectedConv = conversations.find(c => c.id === selectedChat);
      if (!selectedConv) {
        throw new Error('Selected conversation not found');
      }

      const otherUser = getOtherParticipant(selectedConv);
      if (!otherUser) {
        throw new Error('Could not find recipient');
      }

      console.log('Other user found:', otherUser.name, 'Avatar:', otherUser.avatar);
      
      // Resolve the other user's Firebase UID if needed
      let otherUserFirebaseUid = otherUser.id;
      try {
        const otherUserData = await userApi.getUser(otherUser.id);
        if ((otherUserData as any).firebaseUid) {
          otherUserFirebaseUid = (otherUserData as any).firebaseUid;
        }
      } catch {
        // If lookup fails, use the ID we have (it may already be a Firebase UID)
      }
      
      // Use existing Firebase conversation ID or create new one
      let firebaseConvId = firebaseConversationId;
      if (!firebaseConvId) {
        firebaseConvId = await getOrCreateConversation(
          user.id,
          otherUserFirebaseUid,
          user.name,
          user.avatar,
          otherUser.name,
          otherUser.avatar
        );
        console.log('Created new Firebase conversation:', firebaseConvId);
      } else {
        console.log('Using existing Firebase conversation:', firebaseConvId);
      }

      // Store Firebase conversation ID for real-time listening
      setFirebaseConversationId(firebaseConvId);

      // Save to localStorage for persistence
      saveConversationToStorage(selectedChat, {
        ...conversations.find(c => c.id === selectedChat),
        messages: sortMessagesChronologically([...(conversations.find(c => c.id === selectedChat)?.messages || []), newMessage])
      });

      // Send message via Firebase (use Firebase UID for recipient notification)
      await sendMessage(
        firebaseConvId,
        user.id,
        user.name,
        user.avatar,
        textToSend,
        imageToSend || undefined,
        otherUserFirebaseUid // Pass Firebase UID for notification delivery
      );

      console.log('Message sent successfully');
      
      // Update message status from pending to sent
      setConversations(prev => prev.map(conv => {
        if (conv.id === selectedChat) {
          const updatedMessages = conv.messages.map(msg => 
            msg.id === tempId 
              ? { ...msg, status: 'sent' as const } 
              : msg
          );
          return { 
            ...conv, 
            messages: updatedMessages
          };
        }
        return conv;
      }));

      // Update localStorage with sent status
      const updatedConv = conversations.find(c => c.id === selectedChat);
      if (updatedConv) {
        saveConversationToStorage(selectedChat, {
          ...updatedConv,
          messages: updatedConv.messages.map(msg => 
            msg.id === tempId 
              ? { ...msg, status: 'sent' as const } 
              : msg
          )
        });
      }
    } catch (error: any) {
      console.error('Error sending message:', error);
      setSendError(error.message || 'Failed to send message. Please check your connection and try again.');
      
      // Mark message as failed
      setConversations(prev => prev.map(conv => {
        if (conv.id === selectedChat) {
          const updatedMessages = conv.messages.map(msg => 
            msg.id === tempId 
              ? { ...msg, status: 'failed' as const } 
              : msg
          );
          return { 
            ...conv, 
            messages: updatedMessages
          };
        }
        return conv;
      }));
    } finally {
      setIsSending(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      
      // Compress image if too large
      if (base64String.length > 500000) { // 500KB limit
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const maxWidth = 800;
          const scale = Math.min(maxWidth / img.width, 1);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setSelectedImage(compressedBase64);
        };
        img.src = base64String;
      } else {
        setSelectedImage(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const emojis = ['😀', '😂', '🤔', '👍', '👎', '❤️', '🔥', '💡', '🎉', '🙏', '💪', '✨'];
  
  const handleEmojiClick = (emoji: string) => {
    setMessageText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleDeleteConversation = (conversationId: string) => {
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
      clearConversationFromStorage(conversationId);
      if (selectedChat === conversationId) {
        setSelectedChat(null);
        setFirebaseConversationId(null);
      }
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!firebaseConversationId) return;
    
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await deleteMessage(firebaseConversationId, messageId, user.id);
        
        // Update local state to remove the message
        setConversations(prev => prev.map(conv => {
          if (conv.id === selectedChat) {
            return {
              ...conv,
              messages: conv.messages.filter(msg => msg.id !== messageId)
            };
          }
          return conv;
        }));
      } catch (error) {
        console.error('Error deleting message:', error);
        alert('Failed to delete message. You can only delete your own messages.');
      }
    }
  };

  const handleRetryMessage = (failedMsg: Message) => {
    if (!selectedChat || isSending) return;
    
    // Set failed message text/image back to input and remove failed message
    setMessageText(failedMsg.text || '');
    if (failedMsg.imageUrl) {
      setSelectedImage(failedMsg.imageUrl);
    }
    setConversations(prev => prev.map(conv => {
      if (conv.id === selectedChat) {
        return {
          ...conv,
          messages: conv.messages.filter(m => m.id !== failedMsg.id)
        };
      }
      return conv;
    }));
  };

  const handleEditMessage = async (messageId: string) => {
    if (!firebaseConversationId || !editingText.trim()) return;
    
    try {
      await editMessage(firebaseConversationId, messageId, user.id, editingText.trim());
      
      // Update local state
      setConversations(prev => prev.map(conv => {
        if (conv.id === selectedChat) {
          return {
            ...conv,
            messages: conv.messages.map(msg => 
              msg.id === messageId 
                ? { ...msg, text: editingText.trim(), edited: true, editedAt: Date.now() }
                : msg
            )
          };
        }
        return conv;
      }));
      
      setEditingMessage(null);
      setEditingText('');
    } catch (error) {
      console.error('Error editing message:', error);
      alert('Failed to edit message. You can only edit your own messages.');
    }
  };

  const startEditing = (message: Message) => {
    if (message.senderId === user.id) {
      setEditingMessage(message.id);
      setEditingText(message.text);
    }
  };

  const cancelEditing = () => {
    setEditingMessage(null);
    setEditingText('');
  };

  // Listen to other user's online status
  useEffect(() => {
    if (!otherUser) return;
    
    const unsubscribe = listenToUserStatus(otherUser.id, (status) => {
      setUserOnlineStatusState(prev => ({
        ...prev,
        [otherUser.id]: status
      }));
    });
    
    return unsubscribe;
  }, [otherUser]);

  const isUserOnline = (userId: string) => {
    const status = userOnlineStatus[userId];
    if (!status) return false;
    
    // Consider user online if they were active in the last 5 minutes
    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
    return status.online || status.lastSeen > fiveMinutesAgo;
  };

  const formatLastSeen = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleImageDownload = (imageUrl: string, messageId: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `nexusmind-image-${messageId}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageZoom = (imageUrl: string) => {
    setZoomedImage(imageUrl);
  };

  const closeZoom = () => {
    setZoomedImage(null);
  };




  const groupedConversations = groupConversationsByTime(filteredConversations);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {!selectedChat ? (
        <>
          <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center gap-4 mb-3">
              <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
                <i className="fa-solid fa-arrow-left text-lg"></i>
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
            </div>
            {/* Search bar */}
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Search by name or last message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full bg-gray-100 pl-11 pr-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="px-4 py-6 max-w-2xl mx-auto">
            {loadingConversations ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500">Loading conversations...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <i className="fa-solid fa-comments text-3xl text-gray-400"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </h3>
                <p className="text-gray-500">
                  {searchQuery ? 'Try a different search term.' : 'Visit user profiles and click "Message" to start your first conversation.'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedConversations).map(([timeGroup, groupConvs]) => 
                  groupConvs.length > 0 && (
                    <div key={timeGroup}>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-1">{timeGroup}</h3>
                      <div className="space-y-2">
                        {groupConvs.map((conv) => {
                          const otherUser = getOtherParticipant(conv);
                          return (
                            <div
                              key={conv.id}
                              className={`w-full overflow-hidden rounded-xl p-4 text-left transition-all duration-300 ${
                                animatingId === conv.id 
                                  ? 'opacity-0 scale-95 translate-x-full' 
                                  : 'opacity-100 scale-100 translate-x-0'
                              } ${'bg-gray-50 border border-gray-100'}`}
                            >
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => {
                                    setSelectedChat(conv.id);
                                    setFirebaseConversationId(conv.id); // Set Firebase conversation ID
                                  }}
                                  className="flex items-center gap-3 flex-1"
                                >
                                  <div className="relative flex-shrink-0">
                                    <img src={otherUser.avatar} className="w-12 h-12 rounded-full object-cover" alt={otherUser.name} />
                                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${isUserOnline(otherUser.id) ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <p className="truncate text-sm font-semibold text-gray-900">{otherUser.name}</p>
                                      <span className="text-xs text-gray-400 ml-auto">{conv.time}</span>
                                    </div>
                                    <p className="truncate text-sm text-gray-600">
                                      {conv.lastMessage}
                                    </p>
                                  </div>
                                </button>
                                <button
                                  onClick={() => handleDeleteConversation(conv.id)}
                                  className="flex-shrink-0 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                  title="Delete conversation"
                                >
                                  <i className="fa-solid fa-trash text-sm"></i>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setSelectedChat(null)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
                <i className="fa-solid fa-arrow-left text-lg"></i>
              </button>
              {otherUser && (
                <>
                  <button 
                    onClick={() => navigate(`/profile/${otherUser.id}`)}
                    className="relative flex-shrink-0"
                  >
                    <img src={otherUser.avatar} className="w-10 h-10 rounded-full object-cover" alt={otherUser.name} />
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${isUserOnline(otherUser.id) ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{otherUser.name}</p>
                      {/* Verification badge - for demo, show for users with high reputation */}
                      {otherUser.reputation >= 100 && (
                        <i className="fa-solid fa-circle-check text-blue-500 text-xs"></i>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {isUserOnline(otherUser.id) ? 'Active now' : `Last seen ${formatLastSeen(userOnlineStatus[otherUser.id]?.lastSeen || Date.now())}`}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/profile/${otherUser.id}`)}
                    className="px-3 py-1.5 text-xs font-medium text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                  >
                    View Profile
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-4 px-4 py-6 pb-24 max-w-2xl mx-auto">
            {loadingMessages ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500">Loading messages...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedConversation?.messages.map((msg) => {
                  const isOwn = msg.senderId === user.id;
                  const isEditing = editingMessage === msg.id;
                  
                  return (
                    <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 transition-all duration-300 ${isOwn ? 'bg-blue-500 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-700 shadow-sm'} relative group`}>
                        {/* Message status indicator for own messages */}
                        {isOwn && msg.status && (
                          <div className="absolute -top-2 -right-2">
                            {msg.status === 'pending' && (
                              <div className="w-4 h-4 bg-yellow-400 rounded-full animate-pulse flex items-center justify-center text-[9px] text-white" title="Sending...">
                                <i className="fa-solid fa-clock text-[8px]"></i>
                              </div>
                            )}
                            {msg.status === 'sent' && (
                              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-[8px] text-white shadow-sm" title="Sent">
                                <i className="fa-solid fa-check"></i>
                              </div>
                            )}
                            {msg.status === 'failed' && (
                              <button 
                                onClick={() => handleRetryMessage(msg)}
                                className="w-4 h-4 bg-red-500 hover:bg-red-600 rounded-full cursor-pointer flex items-center justify-center text-[8px] text-white shadow-sm transition-transform hover:scale-110" 
                                title="Failed to send. Click to retry"
                              >
                                <i className="fa-solid fa-rotate-right"></i>
                              </button>
                            )}
                          </div>
                        )}
                        
                        {/* Message actions for own messages */}
                        {isOwn && (
                          <div className="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1" style={{ right: msg.status ? '20px' : '0' }}>
                            <button
                              onClick={() => startEditing(msg)}
                              className="p-1 bg-gray-200 hover:bg-gray-300 rounded-full text-xs"
                              title="Edit message"
                            >
                              <i className="fa-solid fa-pen"></i>
                            </button>
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="p-1 bg-red-100 hover:bg-red-200 text-red-600 rounded-full text-xs"
                              title="Delete message"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        )}
                        
                        {msg.imageUrl && (
                          <div className="relative group">
                            <img 
                              src={msg.imageUrl} 
                              alt="Attachment" 
                              className="mb-2 rounded-lg max-h-48 w-full object-cover cursor-pointer"
                              onDoubleClick={() => handleImageZoom(msg.imageUrl!)}
                              title="Double-click to zoom"
                            />
                            <button
                              onClick={(e: React.MouseEvent<HTMLButtonElement>) => handleImageDownload(msg.imageUrl!, msg.id)}
                              className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Download image"
                            >
                              <i className="fa-solid fa-download text-sm"></i>
                            </button>
                          </div>
                        )}
                        
                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="w-full bg-white/20 rounded p-2 text-white text-sm resize-none outline-none"
                              rows={2}
                              autoFocus
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditMessage(msg.id)}
                                className="px-3 py-1 bg-green-500 hover:bg-green-600 rounded text-xs font-medium"
                              >
                                Save
                              </button>
                              <button
                                onClick={cancelEditing}
                                className="px-3 py-1 bg-gray-500 hover:bg-gray-600 rounded text-xs font-medium"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {msg.text && <p>{msg.text}</p>}
                            {msg.edited && (
                              <p className={`text-[10px] italic ${isOwn ? 'text-blue-200' : 'text-gray-400'}`}>
                                (edited {formatMessageTime(msg.editedAt || msg.timestamp)})
                              </p>
                            )}
                          </>
                        )}
                        
                        <p className={`mt-2 text-[11px] ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>{formatMessageTime(msg.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            {/* Error message */}
            {sendError && (
              <div className="mb-3 bg-red-50 border border-red-200 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-circle-exclamation text-red-500"></i>
                  <p className="text-sm text-red-700">{sendError}</p>
                </div>
                <button
                  onClick={() => setSendError(null)}
                  className="text-red-500 hover:text-red-700"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            )}
            
            {/* Image preview */}
            {selectedImage && (
              <div className="mb-3 relative">
                <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-lg" />
                <button
                  onClick={handleRemoveImage}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            )}
            
            {/* Emoji picker */}
            {showEmojiPicker && (
              <div className="mb-3 p-3 bg-gray-100 rounded-xl">
                <div className="grid grid-cols-6 gap-2">
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleEmojiClick(emoji)}
                      className="text-2xl hover:bg-gray-200 rounded p-1 transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                <i className="fa-solid fa-image"></i>
              </button>
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                <i className="fa-regular fa-face-smile"></i>
              </button>
              <input
                type="text"
                value={messageText}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMessageText(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Write a thoughtful reply…"
                className="flex-1 rounded-full border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
              <button
                onClick={handleSend}
                disabled={(!messageText.trim() && !selectedImage) || isSending}
                className={`flex h-10 w-10 items-center justify-center rounded-full ${(messageText.trim() || selectedImage) && !isSending ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400'} transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isSending ? (
                  <i className="fa-solid fa-spinner fa-spin"></i>
                ) : (
                  <i className="fa-solid fa-paper-plane"></i>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Image Zoom Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={closeZoom}
        >
          <div className="relative max-w-4xl max-h-full">
            <img 
              src={zoomedImage} 
              alt="Zoomed" 
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
              onClick={(e: React.MouseEvent<HTMLImageElement>) => e.stopPropagation()}
            />
            <button
              onClick={closeZoom}
              className="absolute -top-4 -right-4 p-2 bg-white hover:bg-gray-100 rounded-full text-gray-800 shadow-lg transition-colors"
              title="Close"
            >
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
            <button
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                handleImageDownload(zoomedImage, 'zoomed');
              }}
              className="absolute -top-4 right-12 p-2 bg-white hover:bg-gray-100 rounded-full text-gray-800 shadow-lg transition-colors"
              title="Download"
            >
              <i className="fa-solid fa-download text-xl"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
