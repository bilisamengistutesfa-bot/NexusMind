
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Notification, User } from '../types';
import { listenToNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification, Notification as FirebaseNotification } from '../lib/notifications';

interface NotificationsProps {
  user: User;
}

const Notifications: React.FC<NotificationsProps> = ({ user }) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Load notifications from Firebase real-time
  useEffect(() => {
    setLoading(true);
    let isInitialLoad = true;
    
    // Set a fallback timeout for initial loading
    const loadingTimeout = setTimeout(() => {
      if (isInitialLoad) {
        isInitialLoad = false;
        setLoading(false);
      }
    }, 3000);

    const unsubscribe = listenToNotifications(user.id, (firebaseNotifications) => {
      isInitialLoad = false;
      clearTimeout(loadingTimeout);

      const transformedNotifications = firebaseNotifications.map((notif: FirebaseNotification) => {
        // Map Firebase notification types to UI types
        let uiType: string = (notif.type as string) || 'system';
        if (notif.type === 'solution_reply' || notif.type === 'solution_accepted') {
          uiType = 'solution';
        } else if (notif.type === 'post_interaction') {
          uiType = 'like';
        }
        
        return {
          id: notif.id,
          userId: notif.userId,
          type: uiType,
          text: notif.message,
          avatar: notif.fromUserAvatar || 'https://picsum.photos/seed/default/100/100',
          read: notif.isRead,
          time: formatTime(notif.timestamp),
          createdAt: notif.timestamp,
          actionUrl: notif.actionUrl || null,
          senderName: notif.fromUserName || 'Someone',
          previewText: notif.title || '',
          solutionId: notif.solutionId || null,
          postId: notif.postId || null,
          metadata: { conversationId: notif.conversationId }
        } as Notification;
      });
      
      setNotifications(transformedNotifications);
      setLoading(false);
    });

    return () => {
      clearTimeout(loadingTimeout);
      unsubscribe();
    };
  }, [user.id]);

  const getDemoNotifications = (): Notification[] => {
    return [
      {
        id: 'demo-1',
        userId: 'user-1',
        type: 'solution',
        text: 'Sarah Johnson posted a solution to your problem about React performance optimization',
        avatar: 'https://picsum.photos/seed/sarah/100/100',
        read: false,
        time: '2m ago',
        createdAt: Date.now() - 120000,
        actionUrl: null,
        senderName: 'Sarah Johnson',
        previewText: 'I suggest using React.memo and useMemo for expensive computations. Also consider code splitting...',
        solutionId: null,
        postId: 'post-1'
      },
      {
        id: 'demo-2',
        userId: 'user-2',
        type: 'follow',
        text: 'Mike Chen started following you',
        avatar: 'https://picsum.photos/seed/mike/100/100',
        read: false,
        time: '15m ago',
        createdAt: Date.now() - 900000,
        actionUrl: null,
        senderName: 'Mike Chen',
        previewText: '',
        solutionId: null,
        postId: null
      },
      {
        id: 'demo-3',
        userId: 'user-3',
        type: 'like',
        text: 'Emily Davis found your solution helpful',
        avatar: 'https://picsum.photos/seed/emily/100/100',
        read: true,
        time: '1h ago',
        createdAt: Date.now() - 3600000,
        actionUrl: null,
        senderName: 'Emily Davis',
        previewText: '',
        solutionId: null,
        postId: null
      },
      {
        id: 'demo-4',
        userId: 'user-4',
        type: 'message',
        text: 'Alex Thompson sent you a message',
        avatar: 'https://picsum.photos/seed/alex/100/100',
        read: true,
        time: '3h ago',
        createdAt: Date.now() - 10800000,
        actionUrl: null,
        senderName: 'Alex Thompson',
        previewText: 'Hey! I saw your post about machine learning. Would love to discuss further...',
        solutionId: null,
        postId: null,
        metadata: { conversationId: 'conv-1' }
      }
    ];
  };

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

  // Group notifications by time periods
  const groupNotificationsByTime = (notifs: Notification[]) => {
    const groups: { [key: string]: Notification[] } = {
      'Today': [],
      'Yesterday': [],
      'This Week': [],
      'Older': []
    };

    const now = Date.now();
    const oneDay = 86400000;
    const oneWeek = 7 * oneDay;

    notifs.forEach(notif => {
      const diff = now - (notif.createdAt || 0);
      if (diff < oneDay) {
        groups['Today'].push(notif);
      } else if (diff < 2 * oneDay) {
        groups['Yesterday'].push(notif);
      } else if (diff < oneWeek) {
        groups['This Week'].push(notif);
      } else {
        groups['Older'].push(notif);
      }
    });

    return groups;
  };


  // Mark individual notification as read
  const markAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(user.id, id);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === id ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(user.id);
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, read: true }))
      );
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  // Toggle selection for bulk actions
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Select all notifications
  const selectAll = () => {
    const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
    setSelectedIds(new Set(unreadIds));
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  // Bulk dismiss selected notifications
  const bulkDismiss = async () => {
    if (selectedIds.size === 0) return;
    
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => deleteNotification(user.id, id))
      );
      setNotifications(prev => prev.filter(notif => !selectedIds.has(notif.id)));
      setSelectedIds(new Set());
      setIsSelectMode(false);
    } catch (error) {
      console.error('Failed to bulk dismiss notifications:', error);
    }
  };

  // Bulk mark selected notifications as read
  const bulkMarkAsRead = async () => {
    if (selectedIds.size === 0) return;
    
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => markNotificationAsRead(user.id, id))
      );
      setNotifications(prev =>
        prev.map(notif =>
          selectedIds.has(notif.id) ? { ...notif, read: true } : notif
        )
      );
      setSelectedIds(new Set());
      setIsSelectMode(false);
    } catch (error) {
      console.error('Failed to bulk mark notifications as read:', error);
    }
  };

  // Dismiss notification with animation
  const dismissNotification = async (id: string) => {
    setAnimatingId(id);
    try {
      await deleteNotification(user.id, id);
      setTimeout(() => {
        setNotifications(prev => prev.filter(notif => notif.id !== id));
        setAnimatingId(null);
      }, 300);
    } catch (error) {
      console.error('Failed to dismiss notification:', error);
      setAnimatingId(null);
    }
  };

  // Handle action button clicks
  const handleReadSolution = (notif: Notification) => {
    markAsRead(notif.id);
    if (notif.postId) {
      navigate(`/solutions/${notif.postId}`);
    }
  };

  const handleViewProfile = (notif: Notification) => {
    markAsRead(notif.id);
    navigate(`/profile/${notif.userId}`);
  };

  const handleMessage = (notif: Notification) => {
    markAsRead(notif.id);
    // If notification has conversation ID or fromUserId, navigate to messages with that context
    if (notif.metadata?.conversationId) {
      navigate(`/messages?conversation=${notif.metadata.conversationId}`);
    } else if (notif.actionUrl) {
      navigate(notif.actionUrl);
    } else {
      navigate('/messages');
    }
  };

  // Quick reply to message notification
  const handleQuickReply = (notif: Notification) => {
    markAsRead(notif.id);
    if (notif.metadata?.conversationId) {
      navigate(`/messages?conversation=${notif.metadata.conversationId}`);
    } else {
      navigate('/messages');
    }
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(notif => {
    return filter === 'all' || (filter === 'unread' && !notif.read);
  });

  const sortedNotifications = filteredNotifications.sort((a, b) => b.createdAt - a.createdAt);
  const groupedNotifications = groupNotificationsByTime(sortedNotifications);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Get notification type icon
  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      mention: 'fa-at',
      reply: 'fa-reply',
      like: 'fa-thumbs-up',
      follow: 'fa-user-plus',
      solution: 'fa-lightbulb',
      vote: 'fa-star',
      system: 'fa-bell',
      streak_reminder: 'fa-fire',
      streak_milestone: 'fa-trophy',
      streak_warning: 'fa-triangle-exclamation',
      badge_earned: 'fa-medal',
      message: 'fa-envelope',
      collaboration_accepted: 'fa-handshake',
      solution_reply: 'fa-reply',
      post_interaction: 'fa-thumbs-up',
      solution_accepted: 'fa-check'
    };
    return icons[type] || 'fa-bell';
  };

  // Get notification type color
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      mention: 'bg-purple-500',
      reply: 'bg-blue-500',
      like: 'bg-red-500',
      follow: 'bg-green-500',
      solution: 'bg-yellow-500',
      vote: 'bg-orange-500',
      system: 'bg-gray-500',
      streak_reminder: 'bg-orange-500',
      streak_milestone: 'bg-yellow-500',
      streak_warning: 'bg-red-500',
      badge_earned: 'bg-purple-500',
      message: 'bg-blue-500',
      collaboration_accepted: 'bg-green-500',
      solution_reply: 'bg-blue-500',
      post_interaction: 'bg-red-500',
      solution_accepted: 'bg-green-500'
    };
    return colors[type] || 'bg-blue-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
              <i className="fa-solid fa-arrow-left text-lg"></i>
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
            {unreadCount > 0 && (
              <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isSelectMode ? (
              <>
                <button
                  onClick={selectAll}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full transition"
                >
                  Select All
                </button>
                <button
                  onClick={clearSelection}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full transition"
                >
                  Cancel
                </button>
                {selectedIds.size > 0 && (
                  <>
                    <button
                      onClick={bulkMarkAsRead}
                      className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-full transition"
                    >
                      Mark Read
                    </button>
                    <button
                      onClick={bulkDismiss}
                      className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-full transition"
                    >
                      Dismiss
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${filter === 'unread' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  Unread
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full transition"
                    title="Mark all as read"
                  >
                    <i className="fa-solid fa-check-double"></i>
                  </button>
                )}
                <button
                  onClick={() => setIsSelectMode(true)}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-full transition"
                  title="Select multiple"
                >
                  <i className="fa-solid fa-list-check"></i>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-6 max-w-2xl mx-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500">Loading notifications...</p>
          </div>
        ) : sortedNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-bell text-3xl text-gray-400"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">All caught up!</h3>
            <p className="text-gray-500">You're all caught up. New notifications will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedNotifications).map(([timeGroup, groupNotifs]) => 
              groupNotifs.length > 0 && (
                <div key={timeGroup}>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-1">{timeGroup}</h3>
                  <div className="space-y-2">
                    {groupNotifs.map((notif) => (
                      <div
                        key={notif.id}
                        className={`relative rounded-xl p-4 transition-all duration-300 ${
                          animatingId === notif.id 
                            ? 'opacity-0 scale-95 translate-x-full' 
                            : 'opacity-100 scale-100 translate-x-0'
                        } ${!notif.read ? 'bg-white border-l-4 border-blue-500 shadow-sm' : 'bg-gray-50 border border-gray-100'} ${selectedIds.has(notif.id) ? 'ring-2 ring-blue-500' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          {isSelectMode && (
                            <div className="flex-shrink-0 pt-1">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(notif.id)}
                                onChange={() => toggleSelection(notif.id)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500 cursor-pointer"
                              />
                            </div>
                          )}
                          <div className="relative flex-shrink-0">
                            <img 
                              src={notif.avatar} 
                              className="w-11 h-11 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity" 
                              alt={notif.senderName || 'User'}
                              onClick={() => handleViewProfile(notif)}
                            />
                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${getTypeColor(notif.type)}`}>
                              <i className={`fa-solid ${getTypeIcon(notif.type)} text-white text-xs`}></i>
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span 
                                className="font-semibold text-gray-900 cursor-pointer hover:underline truncate"
                                onClick={() => handleViewProfile(notif)}
                              >
                                {notif.senderName || 'Someone'}
                              </span>
                              {!notif.read && <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0"></div>}
                              <span className="text-xs text-gray-400 ml-auto">{notif.time}</span>
                            </div>
                            
                            <p className={`text-sm leading-relaxed ${!notif.read ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                              {notif.text}
                            </p>
                            
                            {notif.previewText && (
                              <div className="mt-2 bg-gray-100 rounded-lg p-2.5">
                                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                  {notif.previewText}
                                </p>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                              {notif.type === 'solution' && notif.postId && (
                                <button
                                  onClick={() => handleReadSolution(notif)}
                                  className="px-3 py-1.5 bg-blue-500 text-white rounded-full text-xs font-medium hover:bg-blue-600 transition-colors"
                                >
                                  View Solution
                                </button>
                              )}
                              {notif.type === 'message' && (
                                <>
                                  <button
                                    onClick={() => handleQuickReply(notif)}
                                    className="px-3 py-1.5 bg-blue-500 text-white rounded-full text-xs font-medium hover:bg-blue-600 transition-colors"
                                  >
                                    <i className="fa-solid fa-reply mr-1"></i>Reply
                                  </button>
                                </>
                              )}
                              {notif.type === 'follow' && (
                                <button
                                  onClick={() => handleViewProfile(notif)}
                                  className="px-3 py-1.5 bg-green-500 text-white rounded-full text-xs font-medium hover:bg-green-600 transition-colors"
                                >
                                  View Profile
                                </button>
                              )}
                              <button
                                onClick={() => dismissNotification(notif.id)}
                                className="px-3 py-1.5 text-gray-500 hover:text-gray-700 text-xs font-medium transition-colors"
                              >
                                <i className="fa-solid fa-xmark mr-1"></i>Dismiss
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
