import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { Message } from '../types/index';

interface ChatContextType {
  messageCache: Record<string, Message[]>;
  updateMessageCache: (conversationId: string, messages: Message[]) => void;
  clearMessageCache: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [messageCache, setMessageCache] = useState<Record<string, Message[]>>({});

  const updateMessageCache = (conversationId: string, messages: Message[]) => {
    setMessageCache(prev => ({
      ...prev,
      [conversationId]: messages
    }));
  };

  const clearMessageCache = () => {
    setMessageCache({});
  };

  return (
    <ChatContext.Provider value={{ messageCache, updateMessageCache, clearMessageCache }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
