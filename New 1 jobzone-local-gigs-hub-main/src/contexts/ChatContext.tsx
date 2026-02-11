import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ChatMessage } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';

interface ChatContextType {
  messages: ChatMessage[];
  sendMessage: (taskId: string, recipientId: string, message: string) => Promise<void>;
  getMessages: (taskId: string) => Promise<ChatMessage[]>;
  markAsRead: (messageId: string) => Promise<void>;
  isLoading: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const sendMessage = async (taskId: string, recipientId: string, message: string) => {
    if (!currentUser) {
      toast({
        title: "Error",
        description: "You must be logged in to send messages",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          task_id: taskId,
          sender_id: currentUser.uid,
          recipient_id: recipientId,
          message: message.trim(),
        });

      if (error) throw error;
      // Real-time subscription will handle adding the message to state
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getMessages = async (taskId: string): Promise<ChatMessage[]> => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: ChatMessage[] = data.map(msg => ({
        id: msg.id,
        senderId: msg.sender_id,
        recipientId: msg.recipient_id,
        taskId: msg.task_id,
        message: msg.message,
        createdAt: msg.created_at,
        read: msg.read,
      }));

      setMessages(formattedMessages);
      return formattedMessages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ read: true })
        .eq('id', messageId);

      if (error) throw error;

      // Update local state
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId ? { ...msg, read: true } : msg
        )
      );
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  // Set up real-time subscription for new messages
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          // Filter messages relevant to current user
          if (
            payload.new.sender_id === currentUser.uid ||
            payload.new.recipient_id === currentUser.uid
          ) {
            const newMessage: ChatMessage = {
              id: payload.new.id,
              senderId: payload.new.sender_id,
              recipientId: payload.new.recipient_id,
              taskId: payload.new.task_id,
              message: payload.new.message,
              createdAt: payload.new.created_at,
              read: payload.new.read,
            };

            // Prevent duplicates by checking if message already exists
            setMessages((prev) => {
              if (prev.some(m => m.id === newMessage.id)) {
                return prev;
              }
              return [...prev, newMessage];
            });

            // Show toast for received messages (not sent by current user)
            if (payload.new.sender_id !== currentUser.uid) {
              toast({
                title: 'New message',
                description: 'You have received a new message',
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, toast]);

  const value = {
    messages,
    sendMessage,
    getMessages,
    markAsRead,
    isLoading,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};