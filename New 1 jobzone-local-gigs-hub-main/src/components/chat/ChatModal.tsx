import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { ChatWindow } from './ChatWindow';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import { useTask } from '../../contexts/TaskContext';
import { ChatMessage, User } from '../../types';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string;
  recipientId: string;
}

export const ChatModal: React.FC<ChatModalProps> = ({ 
  isOpen, 
  onClose, 
  taskId, 
  recipientId 
}) => {
  const { messages, getMessages, sendMessage } = useChat();
  const { currentUser } = useAuth();
  const { tasks } = useTask();
  const [taskMessages, setTaskMessages] = useState<ChatMessage[]>([]);
  const [recipientDetails, setRecipientDetails] = useState<User | undefined>();

  // Get task details to determine recipient info
  const task = tasks.find(t => t.id === taskId);

  useEffect(() => {
    if (isOpen && taskId) {
      // Load messages for this task
      getMessages(taskId);
    }
  }, [isOpen, taskId, getMessages]);

  useEffect(() => {
    // Filter messages for this specific task
    const filteredMessages = messages.filter(msg => msg.taskId === taskId);
    setTaskMessages(filteredMessages);
  }, [messages, taskId]);

  useEffect(() => {
    // Mock recipient details - in a real app, you'd fetch from a users table
    if (recipientId && task) {
      // Create mock recipient details based on task information
      const mockRecipient: User = {
        uid: recipientId,
        name: recipientId === task.posterId ? 'Task Poster' : 'Worker',
        email: 'user@example.com',
        phone: '',
        city: '',
        role: recipientId === task.posterId ? 'poster' : 'worker',
        rating: 4.5,
        walletBalance: 0,
        createdAt: new Date().toISOString(),
      };
      setRecipientDetails(mockRecipient);
    }
  }, [recipientId, task]);

  const handleSendMessage = async (message: string) => {
    if (currentUser && recipientId) {
      await sendMessage(taskId, recipientId, message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>
            Chat - {task?.title || 'Task Chat'}
          </DialogTitle>
          <DialogDescription>
            Send messages about this task
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <ChatWindow
            taskId={taskId}
            recipientId={recipientId}
            recipientDetails={recipientDetails}
            messages={taskMessages}
            onSendMessage={handleSendMessage}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
