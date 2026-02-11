import React from 'react';
import { format } from 'date-fns';
import { ChatMessage as ChatMessageType, User } from '../../types';
import { Check, CheckCheck } from 'lucide-react';

interface ChatMessageProps {
  message: ChatMessageType;
  isCurrentUser: boolean;
  senderDetails?: User;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  isCurrentUser,
  senderDetails
}) => {
  const messageTime = new Date(message.createdAt);
  const formattedTime = format(messageTime, 'h:mm a');
  
  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
        isCurrentUser 
          ? 'bg-primary text-primary-foreground rounded-br-sm' 
          : 'bg-muted text-foreground rounded-bl-sm'
      }`}>
        {!isCurrentUser && senderDetails && (
          <div className="text-xs font-medium text-muted-foreground mb-1">
            {senderDetails.name || 'User'}
          </div>
        )}
        <p className="text-sm leading-relaxed">{message.message}</p>
        <div className={`flex items-center justify-end gap-1 text-xs mt-1 ${isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
          <span>{formattedTime}</span>
          {isCurrentUser && (
            message.read ? (
              <CheckCheck className="h-3.5 w-3.5" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )
          )}
        </div>
      </div>
    </div>
  );
};
