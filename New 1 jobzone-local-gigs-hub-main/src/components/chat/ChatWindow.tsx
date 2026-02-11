
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage as ChatMessageComponent } from './ChatMessage';
import { ChatMessage, User } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Send } from 'lucide-react';

interface ChatWindowProps {
  taskId: string;
  recipientId: string;
  recipientDetails?: User;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ 
  taskId, 
  recipientId, 
  recipientDetails,
  messages, 
  onSendMessage 
}) => {
  const { currentUser } = useAuth();
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSendMessage = () => {
    if (messageText.trim() && currentUser) {
      onSendMessage(messageText);
      setMessageText('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  if (!currentUser) {
    return <div className="p-4 text-center text-gray-500">Please log in to send messages</div>;
  }
  
  return (
    <div className="flex flex-col h-[500px] bg-background rounded-lg overflow-hidden">
      <div className="bg-muted border-b p-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
            {recipientDetails?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="font-medium text-foreground">
              {recipientDetails ? recipientDetails.name : 'Chat'}
            </h3>
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            No messages yet. Start the conversation!
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessageComponent
                key={msg.id}
                message={msg}
                isCurrentUser={msg.senderId === currentUser.uid}
                senderDetails={recipientDetails && msg.senderId === recipientId ? recipientDetails : undefined}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>
      
      <div className="border-t bg-muted/50 p-3">
        <div className="flex items-center gap-2">
          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 border border-border rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none bg-background text-foreground"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
            className="bg-primary text-primary-foreground p-2.5 rounded-lg disabled:opacity-50 hover:bg-primary/90 transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
