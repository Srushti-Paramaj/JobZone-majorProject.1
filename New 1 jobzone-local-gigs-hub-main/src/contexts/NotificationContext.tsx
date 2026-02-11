import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Notification {
  id: string;
  userId: string;
  type: 'bid' | 'message' | 'task_update' | 'payment' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  taskId?: string;
  actionUrl?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Load notifications from localStorage on mount
  useEffect(() => {
    if (currentUser) {
      const stored = localStorage.getItem(`notifications_${currentUser.uid}`);
      if (stored) {
        setNotifications(JSON.parse(stored));
      }
    }
  }, [currentUser]);

  // Save notifications to localStorage
  useEffect(() => {
    if (currentUser && notifications.length > 0) {
      localStorage.setItem(`notifications_${currentUser.uid}`, JSON.stringify(notifications));
    }
  }, [notifications, currentUser]);

  // Listen for real-time chat messages
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('notifications-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          if (payload.new.recipient_id === currentUser.uid && payload.new.sender_id !== currentUser.uid) {
            addNotification({
              userId: currentUser.uid,
              type: 'message',
              title: 'New Message',
              message: 'You have received a new message',
              taskId: payload.new.task_id,
              actionUrl: `/task/${payload.new.task_id}`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);

  // Listen for bid updates
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('notifications-bids')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
        },
        async (payload) => {
          // Check if this bid is on a task the current user posted
          const { data: task } = await supabase
            .from('tasks')
            .select('poster_id, title')
            .eq('id', payload.new.task_id)
            .single();

          if (task && task.poster_id === currentUser.uid) {
            addNotification({
              userId: currentUser.uid,
              type: 'bid',
              title: 'New Bid Received',
              message: `A new bid of ₹${payload.new.bid_amount} was placed on "${task.title}"`,
              taskId: payload.new.task_id,
              actionUrl: `/task/${payload.new.task_id}`,
            });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bids',
        },
        async (payload) => {
          // Notify worker when their bid is accepted/rejected
          if (payload.new.worker_id === currentUser.uid) {
            const status = payload.new.status;
            if (status === 'accepted' || status === 'rejected') {
              const { data: task } = await supabase
                .from('tasks')
                .select('title')
                .eq('id', payload.new.task_id)
                .single();

              addNotification({
                userId: currentUser.uid,
                type: 'bid',
                title: status === 'accepted' ? 'Bid Accepted!' : 'Bid Rejected',
                message: status === 'accepted' 
                  ? `Your bid on "${task?.title || 'a task'}" was accepted!`
                  : `Your bid on "${task?.title || 'a task'}" was rejected`,
                taskId: payload.new.task_id,
                actionUrl: `/task/${payload.new.task_id}`,
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);

  // Listen for task updates
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('notifications-tasks')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          const newStatus = payload.new.status;
          const oldStatus = payload.old?.status;

          // Notify worker when task is completed
          if (payload.new.accepted_worker_id === currentUser.uid && newStatus === 'completed' && oldStatus !== 'completed') {
            addNotification({
              userId: currentUser.uid,
              type: 'payment',
              title: 'Task Completed!',
              message: `Payment of ₹${payload.new.pay_amount} received for "${payload.new.title}"`,
              taskId: payload.new.id,
              actionUrl: `/task/${payload.new.id}`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser]);

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50 notifications

    // Show toast
    toast({
      title: notification.title,
      description: notification.message,
    });
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
    if (currentUser) {
      localStorage.removeItem(`notifications_${currentUser.uid}`);
    }
  };

  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
