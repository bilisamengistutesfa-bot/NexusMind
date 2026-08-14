
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, Message, Conversation } from '../types';
import { userApi } from '../lib/backendApi';
import { 
  getOrCreateConversation, 
  sendMessage, 
  listenToMessages, 
  listenToConversations,
  markMessagesAsRead 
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
  const [showMenu, setShowMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize real-time conversations from Firebase
  useEffect(() => {
    console.log('Initializing Firebase conversations for user:', user.id);
    setLoadingConversations(true);
    const unsubscribe = listenToConversations(user.id, (firebaseConversations) => {
      console.log('Firebase conversations received:', firebaseConversations.length);
      const transformedConversations: Conversation[] = firebaseConversations.map(conv => {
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
          messages: [],
          lastMessage: conv.lastMessage || 'No messages yet',
          time: formatTime(conv.lastMessageTime),
          timestamp: conv.lastMessageTime
        };
      });

      setLoadingConversations(false);

      // Check if conversationId parameter is present (from notification)
      const targetConversationId = searchParams.get('conversationId');
      // Check if userId parameter is present (from public profile message button)
      const targetUserId = searchParams.get('userId');
      const targetUserName = searchParams.get('name');
      const targetUserAvatar = searchParams.get('avatar');
      const targetUsername = searchParams.get('username');

      // If conversationId is present from notification, select that conversation
      if (targetConversationId) {
        const targetConv = transformedConversations.find(conv => conv.id === targetConversationId);
        if (targetConv) {
          setSelectedChat(targetConv.id);
          setFirebaseConversationId(targetConv.id);
        }
      }

      // If no conversations from Firebase, add demo content
      if (transformedConversations.length === 0) {
        const demoConversations: Conversation[] = [
          {
            id: 'demo-conv-1',
            participants: [
              {
                id: 'user-1',
                name: 'Sarah Johnson',
                username: 'sarahj',
                email: 'sarah@example.com',
                avatar: 'https://picsum.photos/seed/sarah/100/100',
                reputation: 150
              },
              user
            ],
            messages: [
              {
                id: 'msg-1',
                senderId: 'user-1',
                text: 'Hey! I saw your post about React performance. The solution you mentioned about using useMemo is really helpful!',
                timestamp: Date.now() - 3600000
              },
              {
                id: 'msg-2',
                senderId: user.id,
                text: 'Thanks Sarah! I\'m glad it helped. Are you working on any React projects right now?',
                timestamp: Date.now() - 3000000
              },
              {
                id: 'msg-3',
                senderId: 'user-1',
                text: 'Yes! I\'m building a dashboard app. Would love to get your feedback on it sometime.',
                timestamp: Date.now() - 2400000
              }
            ],
            lastMessage: 'Yes! I\'m building a dashboard app. Would love to get your feedback on it sometime.',
            time: '40m ago',
            timestamp: Date.now() - 2400000
          },
          {
            id: 'demo-conv-2',
            participants: [
              {
                id: 'user-2',
                name: 'Mike Chen',
                username: 'mikechen',
                email: 'mike@example.com',
                avatar: 'https://picsum.photos/seed/mike/100/100',
                reputation: 89
              },
              user
            ],
            messages: [
              {
                id: 'msg-4',
                senderId: 'user-2',
                text: 'Hi there! I noticed we have similar interests in machine learning. Would you like to collaborate on a project?',
                timestamp: Date.now() - 86400000
              }
            ],
            lastMessage: 'Hi there! I noticed we have similar interests in machine learning. Would you like to collaborate on a project?',
            time: '1d ago',
            timestamp: Date.now() - 86400000
          }
        ];
        
        // If userId parameter is present, fetch real user data and create conversation
        if (targetUserId) {
          const fetchTargetUser = async () => {
            try {
              const targetUserData = await userApi.getUser(targetUserId);
              const newConv: Conversation = {
                id: `new-conv-${Date.now()}`, // Temporary ID, will be replaced with Firebase ID when message is sent
                participants: [
                  {
                    id: targetUserId,
                    name: targetUserData.name || targetUserName || 'New Contact',
                    username: targetUserData.username || targetUsername || 'newcontact',
                    email: (targetUserData as any).email || '',
                    avatar: targetUserData.avatar || targetUserAvatar || 'https://picsum.photos/seed/newcontact/100/100',
                    reputation: targetUserData.reputation || 0
                  },
                  user
                ],
                messages: [],
                lastMessage: 'Start a conversation',
                time: 'Just now',
                timestamp: Date.now()
              };
              console.log('Created new conversation with user avatar:', newConv.participants[0].avatar);
              setConversations([newConv, ...demoConversations]);
              setSelectedChat(newConv.id);
              setFirebaseConversationId(null); // Will be set when message is sent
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
                messages: [],
                lastMessage: 'Start a conversation',
                time: 'Just now',
                timestamp: Date.now()
              };
              setConversations([newConv, ...demoConversations]);
              setSelectedChat(newConv.id);
              setFirebaseConversationId(null); // Will be set when message is sent
            }
          };
          fetchTargetUser();
        } else {
          setConversations(demoConversations);
          if (demoConversations.length > 0 && window.innerWidth >= 768 && !selectedChat) {
            setSelectedChat(demoConversations[0].id);
            setFirebaseConversationId(null); // Demo conversations don't have Firebase IDs
          }
        }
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
            // Create a temporary conversation that will sync with Firebase when message is sent
            const tempConv: Conversation = {
              id: `temp-conv-${Date.now()}`,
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
              messages: [],
              lastMessage: 'Start a conversation',
              time: 'Just now',
              timestamp: Date.now()
            };
            setConversations([tempConv, ...transformedConversations]);
            setSelectedChat(tempConv.id);
            setFirebaseConversationId(null); // Will be set when message is sent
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
    // Use the actual conversation ID (should be Firebase ID after sync)
    const conversationToListen = selectedChat;
    
    const unsubscribe = listenToMessages(conversationToListen, (firebaseMessages) => {
      const transformedMessages: Message[] = firebaseMessages.map(msg => ({
        id: msg.id,
        senderId: msg.senderId,
        text: msg.text,
        timestamp: msg.timestamp,
        imageUrl: msg.imageUrl
      }));

      setConversations(prev => prev.map((conv: Conversation) => {
        if (conv.id === selectedChat) {
          // SMART MERGE: Preserve existing messages, only add new ones
          const existingIds = new Set(conv.messages.map((m: Message) => m.id));
          const newMessages = transformedMessages.filter((msg: Message) => !existingIds.has(msg.id));
          
          // Only update if there are new messages from Firebase
          if (newMessages.length > 0) {
            const mergedMessages = [...conv.messages, ...newMessages];
            mergedMessages.sort((a, b) => a.timestamp - b.timestamp);
            return { ...conv, messages: mergedMessages };
          }
          
          // If Firebase has messages but we have none (initial load), use Firebase
          if (conv.messages.length === 0 && transformedMessages.length > 0) {
            return { ...conv, messages: transformedMessages };
          }
          
          // Keep existing state if no new messages from Firebase
          return conv;
        }
        return conv;
      }));
      setLoadingMessages(false);
    });

    return () => unsubscribe();
  }, [selectedChat]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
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
    if ((!messageText.trim() && !selectedImage) || !selectedChat) return;

    console.log('Sending message - Selected chat:', selectedChat, 'Message text:', messageText.trim());

    try {
      // Get conversation participants to create Firebase conversation if needed
      const selectedConv = conversations.find(c => c.id === selectedChat);
      if (!selectedConv) {
        console.error('Selected conversation not found');
        return;
      }

      const otherUser = getOtherParticipant(selectedConv);
      if (!otherUser) {
        console.error('Other user not found in conversation');
        return;
      }

      console.log('Other user found:', otherUser.name, 'Avatar:', otherUser.avatar);
      
      // Create or get Firebase conversation
      const firebaseConvId = await getOrCreateConversation(
        user.id,
        otherUser.id,
        user.name,
        user.avatar,
        otherUser.name,
        otherUser.avatar
      );

      console.log('Firebase conversation ID:', firebaseConvId);

      // Store Firebase conversation ID for real-time listening
      setFirebaseConversationId(firebaseConvId);

      // Update the conversation ID in our local state to match Firebase
      setConversations(prev => prev.map((conv: Conversation) => {
        if (conv.id === selectedChat) {
          return { ...conv, id: firebaseConvId };
        }
        return conv;
      }));

      // Update selected chat to use Firebase conversation ID
      setSelectedChat(firebaseConvId);

      // Create temporary message for immediate UI feedback
      const tempMessageId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const tempMessage: Message = {
        id: tempMessageId,
        senderId: user.id,
        text: messageText.trim(),
        timestamp: Date.now(),
        imageUrl: selectedImage || undefined
      };

      // Append temporary message to existing messages
      setConversations(prev => prev.map((conv: Conversation) => {
        if (conv.id === firebaseConvId) {
          return { 
            ...conv, 
            messages: [...conv.messages, tempMessage],
            lastMessage: messageText.trim() || 'Image',
            time: 'Just now',
            timestamp: Date.now()
          };
        }
        return conv;
      }));

      // Send message via Firebase
      await sendMessage(
        firebaseConvId,
        user.id,
        user.name,
        user.avatar,
        messageText.trim(),
        selectedImage || undefined,
        otherUser.id // Pass recipient ID for notification
      );

      console.log('Message sent successfully');
      
      // Clean up temporary message after Firebase sync (3 seconds to allow Firebase to update)
      setTimeout(() => {
        setConversations(prev => prev.map((conv: Conversation) => {
          if (conv.id === firebaseConvId) {
            return { 
              ...conv, 
              messages: conv.messages.filter((m: Message) => m.id !== tempMessageId)
            };
          }
          return conv;
        }));
      }, 3000);
      
      setMessageText('');
      setSelectedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove temporary message on error
      setConversations(prev => prev.map((conv: Conversation) => {
        if (conv.id === selectedChat) {
          return { 
            ...conv, 
            messages: conv.messages.filter((m: Message) => !m.id.startsWith('temp-'))
          };
        }
        return conv;
      }));
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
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
                placeholder="Search conversations..."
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
                  {searchQuery ? 'Try a different search term.' : 'Start a thoughtful exchange with someone in the community.'}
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
                            <button
                              key={conv.id}
                              onClick={() => {
                                setSelectedChat(conv.id);
                                setFirebaseConversationId(conv.id); // Set Firebase conversation ID
                              }}
                              className={`w-full overflow-hidden rounded-xl p-4 text-left transition-all duration-300 ${
                                animatingId === conv.id 
                                  ? 'opacity-0 scale-95 translate-x-full' 
                                  : 'opacity-100 scale-100 translate-x-0'
                              } ${conv.unreadCount && conv.unreadCount > 0 ? 'bg-white border-l-4 border-blue-500 shadow-sm' : 'bg-gray-50 border border-gray-100'}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="relative flex-shrink-0">
                                  <img src={otherUser.avatar} className="w-12 h-12 rounded-full object-cover" alt={otherUser.name} />
                                  {conv.unreadCount && conv.unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
                                      {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="truncate text-sm font-semibold text-gray-900">{otherUser.name}</p>
                                    <span className="text-xs text-gray-400 ml-auto">{conv.time}</span>
                                  </div>
                                  <p className={`truncate text-sm ${conv.unreadCount && conv.unreadCount > 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                                    {conv.lastMessage}
                                  </p>
                                </div>
                              </div>
                            </button>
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
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{otherUser.name}</p>
                      {/* Verification badge - for demo, show for users with high reputation */}
                      {otherUser.reputation >= 100 && (
                        <i className="fa-solid fa-circle-check text-blue-500 text-xs"></i>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">Active now</p>
                  </div>
                  <button
                    onClick={() => navigate(`/profile/${otherUser.id}`)}
                    className="px-3 py-1.5 text-xs font-medium text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100"
                  >
                    <i className="fa-solid fa-ellipsis-vertical text-lg"></i>
                  </button>
                </>
              )}
            </div>
            
            {/* Safety menu dropdown */}
            {showMenu && (
              <div className="absolute right-4 top-16 z-20 w-48 rounded-xl bg-white shadow-lg border border-gray-200">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    // TODO: Implement block user
                    alert('Block user functionality coming soon');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <i className="fa-solid fa-ban"></i>
                  Block User
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    // TODO: Implement report user
                    alert('Report user functionality coming soon');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <i className="fa-solid fa-flag"></i>
                  Report User
                </button>
              </div>
            )}
          </div>

          {/* Conversation context card */}
          {selectedConversation?.context && (
            <div className="mx-4 mt-4 rounded-xl bg-blue-50 border border-blue-100 p-3">
              <p className="text-xs font-semibold text-blue-600 mb-1">Started from:</p>
              <p className="text-sm text-gray-700 line-clamp-2">
                "{selectedConversation.context.title}"
              </p>
              <button
                onClick={() => {
                  if (selectedConversation.context?.type === 'solution' || selectedConversation.context?.type === 'post') {
                    navigate(`/solutions/${selectedConversation.context.itemId}`);
                  }
                }}
                className="mt-2 text-xs font-medium text-blue-500 hover:underline"
              >
                View original post →
              </button>
            </div>
          )}

          <div className="space-y-4 px-4 py-6 pb-24 max-w-2xl mx-auto">
            {loadingMessages ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500">Loading messages...</p>
              </div>
            ) : (!loadingMessages && selectedConversation?.messages.length === 0) ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <i className="fa-solid fa-paper-plane text-3xl text-gray-400"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Start the conversation</h3>
                <p className="text-gray-500">Send a message to begin connecting with {otherUser?.name}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedConversation?.messages.map((msg) => {
                  const isOwn = msg.senderId === user.id;
                  return (
                    <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 transition-all duration-300 ${isOwn ? 'bg-blue-500 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-700 shadow-sm'}`}>
                        {msg.imageUrl && (
                          <img 
                            src={msg.imageUrl} 
                            alt="Attachment" 
                            className="mb-2 rounded-lg max-h-48 w-full object-cover"
                          />
                        )}
                        {msg.text && <p>{msg.text}</p>}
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
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Write a thoughtful reply…"
                className="flex-1 rounded-full border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
              <button
                onClick={handleSend}
                disabled={!messageText.trim() && !selectedImage}
                className={`flex h-10 w-10 items-center justify-center rounded-full ${(messageText.trim() || selectedImage) ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400'} transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Messages;
