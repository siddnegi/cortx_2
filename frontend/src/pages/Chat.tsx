import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Conversation, Message, QueryResponse } from '../types/index';
import api from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';

const Chat: React.FC = () => {
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversation) {
      loadMessages(currentConversation);
    } else {
      setMessages([]);
    }
  }, [currentConversation]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const response = await api.get(API_ENDPOINTS.conversations);
      setConversations(response.data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await api.get(API_ENDPOINTS.conversation(conversationId));
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const createNewConversation = async () => {
    try {
      const response = await api.post(API_ENDPOINTS.conversations, {
        title: 'New Conversation',
      });
      const newConv = response.data;
      setConversations([newConv, ...conversations]);
      setCurrentConversation(newConv.id);
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await api.delete(API_ENDPOINTS.conversation(id));
      setConversations(conversations.filter((c) => c.id !== id));
      if (currentConversation === id) {
        setCurrentConversation(null);
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const sendMessage = async (query: string) => {
    if (!currentConversation) {
      // Create new conversation first
      try {
        const response = await api.post(API_ENDPOINTS.conversations, {
          title: query.slice(0, 50) + (query.length > 50 ? '...' : ''),
        });
        const newConv = response.data;
        setConversations([newConv, ...conversations]);
        setCurrentConversation(newConv.id);
        
        // Send message to new conversation
        await sendMessageToConversation(newConv.id, query);
      } catch (error) {
        console.error('Failed to create conversation:', error);
      }
    } else {
      await sendMessageToConversation(currentConversation, query);
    }
  };

  const sendMessageToConversation = async (conversationId: string, query: string) => {
    setLoading(true);

    // Add user message immediately
    const userMessage: Message = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content: query,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Add loading placeholder for assistant
    const loadingMessage: Message = {
      id: 'loading',
      role: 'assistant',
      content: '...',
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, loadingMessage]);

    try {
      const response = await api.post<QueryResponse>(
        API_ENDPOINTS.query(conversationId),
        { query }
      );

      // Remove loading message and add real response
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== 'loading');
        
        const assistantMessage: Message = {
          id: response.data.assistant_message_id,
          role: 'assistant',
          content: response.data.answer,
          references: response.data.references,
          pmid_list: response.data.pmid_list,
          context_summary: response.data.context_summary,
          timing: response.data.timing,
          created_at: new Date().toISOString(),
        };
        
        return [...filtered, assistantMessage];
      });

      // Refresh conversations to update title
      loadConversations();
    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Remove loading message and show error
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== 'loading');
        
        const errorMessage: Message = {
          id: 'error-' + Date.now(),
          role: 'assistant',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          created_at: new Date().toISOString(),
        };
        
        return [...filtered, errorMessage];
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConversation={currentConversation}
        onSelectConversation={setCurrentConversation}
        onNewConversation={createNewConversation}
        onDeleteConversation={deleteConversation}
        user={user}
        onLogout={logout}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mr-4 p-2 hover:bg-gray-100 rounded-lg lg:hidden"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Cortx AI</h1>
            <p className="text-sm text-gray-600">Medical Research Assistant</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.length === 0 && !loading && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome, Dr. {user?.full_name?.split(' ')[1]}</h2>
                <p className="text-gray-600">Start a conversation by asking a medical research question</p>
              </div>
            )}

            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <ChatInput onSend={sendMessage} disabled={loading} />
      </div>
    </div>
  );
};

export default Chat;
