import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import type { Conversation, Message } from '../types/index';
import api from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';

const Chat: React.FC = () => {
  const { user, logout } = useAuth();
  const { messageCache, updateMessageCache } = useChat();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeRequestsRef = useRef<Map<string, AbortController>>(new Map());
  const activePollsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map()); // Track active polling intervals

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversation) {
      // Always load from backend on conversation change
      loadMessages(currentConversation);
      
      // Check for pending tasks in localStorage
      const storedTasks = localStorage.getItem(`pending_tasks_${currentConversation}`);
      if (storedTasks) {
        const tasks = JSON.parse(storedTasks);
        tasks.forEach((taskId: string) => {
          // Resume polling for this task
          startPolling(taskId, currentConversation);
        });
      }
    } else {
      setMessages([]);
    }
  }, [currentConversation]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cleanup on unmount - abort all active requests and polls
  useEffect(() => {
    return () => {
      activeRequestsRef.current.forEach(controller => controller.abort());
      activeRequestsRef.current.clear();
      activePollsRef.current.forEach(interval => clearInterval(interval));
      activePollsRef.current.clear();
    };
  }, []);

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
      const loadedMessages = response.data.messages;
      setMessages(loadedMessages);
      // Update cache in context
      updateMessageCache(conversationId, loadedMessages);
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
    // Add user message immediately
    const userMessage: Message = {
      id: 'temp-user-' + Date.now(),
      role: 'user',
      content: query,
      created_at: new Date().toISOString(),
    };
    
    // Update messages and cache
    const updateMessages = (updater: (prev: Message[]) => Message[]) => {
      setMessages(prev => {
        const updated = updater(prev);
        // Update cache in context for this conversation
        updateMessageCache(conversationId, updated);
        return updated;
      });
    };

    updateMessages(prev => [...prev, userMessage]);

    // Add loading placeholder for assistant
    const loadingMessageId = 'loading-' + Date.now();
    const loadingMessage: Message = {
      id: loadingMessageId,
      role: 'assistant',
      content: 'Thinking...',
      created_at: new Date().toISOString(),
    };
    updateMessages(prev => [...prev, loadingMessage]);

    // Create abort controller for this request
    const abortController = new AbortController();
    const requestId = Date.now().toString();
    activeRequestsRef.current.set(requestId, abortController);

    try {
      // Submit task
      const taskResponse = await api.post(
        API_ENDPOINTS.query(conversationId),
        { query },
        { signal: abortController.signal }
      );

      const taskId = taskResponse.data.task_id;
      
      // Store task ID in localStorage for recovery on refresh
      const storedTasks = localStorage.getItem(`pending_tasks_${conversationId}`);
      const tasks = storedTasks ? JSON.parse(storedTasks) : [];
      tasks.push(taskId);
      localStorage.setItem(`pending_tasks_${conversationId}`, JSON.stringify(tasks));

      // Start polling
      startPolling(taskId, conversationId, loadingMessageId);

    } catch (error: any) {
      // Don't show error if request was aborted (navigation)
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        console.log('Request canceled due to navigation');
        return;
      }

      console.error('Failed to send message:', error);
      
      // Remove loading message and show error
      updateMessages(prev => {
        const filtered = prev.filter((m) => m.id !== loadingMessageId);
        
        const errorMessage: Message = {
          id: 'error-' + Date.now(),
          role: 'assistant',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          created_at: new Date().toISOString(),
        };
        
        return [...filtered, errorMessage];
      });
    } finally {
      activeRequestsRef.current.delete(requestId);
    }
  };

  const startPolling = (taskId: string, conversationId: string, loadingMessageId?: string) => {
    // Don't start if already polling
    if (activePollsRef.current.has(taskId)) {
      return;
    }

    const updateMessages = (updater: (prev: Message[]) => Message[]) => {
      setMessages(prev => {
        const updated = updater(prev);
        updateMessageCache(conversationId, updated);
        return updated;
      });
    };

    // Poll for completion
    const pollInterval = setInterval(async () => {
      try {
        const statusResponse = await api.get(API_ENDPOINTS.task(taskId));
        const status = statusResponse.data.status;

        if (status === 'completed') {
          clearInterval(pollInterval);
          activePollsRef.current.delete(taskId);
          
          // Remove from localStorage
          const storedTasks = localStorage.getItem(`pending_tasks_${conversationId}`);
          if (storedTasks) {
            const tasks = JSON.parse(storedTasks).filter((id: string) => id !== taskId);
            if (tasks.length > 0) {
              localStorage.setItem(`pending_tasks_${conversationId}`, JSON.stringify(tasks));
            } else {
              localStorage.removeItem(`pending_tasks_${conversationId}`);
            }
          }
          
          // Reload messages from backend to get the complete message
          loadMessages(conversationId);
          
          // Refresh conversations to update title
          loadConversations();
        } else if (status === 'error') {
          clearInterval(pollInterval);
          activePollsRef.current.delete(taskId);
          
          // Remove from localStorage
          const storedTasks = localStorage.getItem(`pending_tasks_${conversationId}`);
          if (storedTasks) {
            const tasks = JSON.parse(storedTasks).filter((id: string) => id !== taskId);
            if (tasks.length > 0) {
              localStorage.setItem(`pending_tasks_${conversationId}`, JSON.stringify(tasks));
            } else {
              localStorage.removeItem(`pending_tasks_${conversationId}`);
            }
          }
          
          // Show error message only if we have a loading message ID
          if (loadingMessageId) {
            updateMessages(prev => {
              const filtered = prev.filter((m) => m.id !== loadingMessageId);
              
              const errorMessage: Message = {
                id: 'error-' + Date.now(),
                role: 'assistant',
                content: `Error: ${statusResponse.data.error}`,
                created_at: new Date().toISOString(),
              };
              
              return [...filtered, errorMessage];
            });
          } else {
            // Just reload to show any error state from backend
            loadMessages(conversationId);
          }
        } else if (loadingMessageId) {
          // Update loading message with status (only if we have loading message)
          updateMessages(prev =>
            prev.map(msg =>
              msg.id === loadingMessageId
                ? { ...msg, content: status === 'processing' ? 'Processing query...' : 'Thinking...' }
                : msg
            )
          );
        }
      } catch (pollError) {
        console.error('Polling error:', pollError);
      }
    }, 2000); // Poll every 2 seconds

    // Store interval for cleanup
    activePollsRef.current.set(taskId, pollInterval);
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
            {messages.length === 0 && (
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
        <ChatInput onSend={sendMessage} />
      </div>
    </div>
  );
};

export default Chat;
