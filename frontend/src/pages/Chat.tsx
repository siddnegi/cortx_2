import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { useLocation } from 'react-router-dom';
import type { Conversation, Message } from '../types/index';
import api from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import Header from '../components/Header';

const Chat: React.FC = () => {
  const { user } = useAuth();
  const { updateMessageCache } = useChat();
  const location = useLocation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeRequestsRef = useRef<Map<string, AbortController>>(new Map());
  const activePollsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map()); // Track active polling intervals
  const [activeConversations, setActiveConversations] = useState<Set<string>>(new Set()); // Track conversations with pending tasks

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Check for newChat state from Header navigation
  useEffect(() => {
    if (location.state?.newChat) {
      // Reset to new chat window
      setCurrentConversation(null);
      setMessages([]);
      // Clear the state to prevent repeated resets
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Track if we're creating a new conversation to avoid loading messages immediately
  const isCreatingNewConversation = useRef(false);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversation) {
      // Skip loading if we just created this conversation (first message is being sent)
      if (isCreatingNewConversation.current) {
        isCreatingNewConversation.current = false;
        return;
      }
      
      // Always load from backend on conversation change
      loadMessages(currentConversation);
      
      // Check for pending tasks in localStorage
      const storedTasks = localStorage.getItem(`pending_tasks_${currentConversation}`);
      if (storedTasks) {
        const tasks = JSON.parse(storedTasks);
        if (tasks.length > 0) {
          // Mark conversation as active
          setActiveConversations(prev => new Set(prev).add(currentConversation));
          
          tasks.forEach((taskId: string) => {
            // Resume polling for this task
            startPolling(taskId, currentConversation);
          });
        }
      }
    } else {
      setMessages([]);
    }
  }, [currentConversation]);

  // Restore active conversations from localStorage on mount
  useEffect(() => {
    const activeConvIds = new Set<string>();
    
    // Check all conversations for pending tasks
    conversations.forEach(conv => {
      const storedTasks = localStorage.getItem(`pending_tasks_${conv.id}`);
      if (storedTasks) {
        const tasks = JSON.parse(storedTasks);
        if (tasks.length > 0) {
          activeConvIds.add(conv.id);
        }
      }
    });
    
    if (activeConvIds.size > 0) {
      setActiveConversations(activeConvIds);
    }
  }, [conversations]);

  // Auto-scroll to bottom only when user sends a message
  const prevMessagesLengthRef = useRef(messages.length);
  
  useEffect(() => {
    const isNewMessage = messages.length > prevMessagesLengthRef.current;
    const lastMessage = messages[messages.length - 1];
    
    // Scroll when:
    // 1. User sends a new message (so they see their question)
    // 2. Loading animation starts (so they see the loader)
    // DO NOT scroll when assistant content updates (preserves reading position)
    const isUserMessage = lastMessage?.role === 'user';
    const isLoadingMessage = lastMessage?.role === 'assistant' && lastMessage?.content === 'loading';
    
    if (isNewMessage && (isUserMessage || isLoadingMessage)) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    
    prevMessagesLengthRef.current = messages.length;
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
    // Don't create a blank conversation in backend
    // Just switch to empty state - conversation will be created when user sends first message
    setCurrentConversation(null);
    setMessages([]);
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
        
        // Flag that we're creating a new conversation to prevent loadMessages from running
        isCreatingNewConversation.current = true;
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
      content: 'loading',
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
      
      // Mark conversation as active
      setActiveConversations(prev => new Set(prev).add(conversationId));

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
              // Remove conversation from active set when all tasks complete
              setActiveConversations(prev => {
                const newSet = new Set(prev);
                newSet.delete(conversationId);
                return newSet;
              });
            }
          }
          
          // Reload messages from backend to get the complete message
          await loadMessages(conversationId);
          
          // Continue polling for reference updates (background metadata fetching)
          let referenceCheckCount = 0;
          const maxReferenceChecks = 15; // Check for 15 more seconds
          
          // Get initial reference count from the loaded messages
          const getLatestReferenceCount = async () => {
            try {
              const messagesResponse = await api.get(API_ENDPOINTS.conversation(conversationId));
              const updatedMessages = messagesResponse.data.messages;
              const lastMessage = updatedMessages[updatedMessages.length - 1];
              return lastMessage.references?.length || 0;
            } catch {
              return 0;
            }
          };
          
          let previousReferenceCount = await getLatestReferenceCount();
          
          const referenceInterval = setInterval(async () => {
            referenceCheckCount++;
            if (referenceCheckCount >= maxReferenceChecks) {
              clearInterval(referenceInterval);
              return;
            }
            
            try {
              const currentReferenceCount = await getLatestReferenceCount();
              
              if (currentReferenceCount > previousReferenceCount) {
                console.log(`References updated: ${previousReferenceCount} -> ${currentReferenceCount}`);
                previousReferenceCount = currentReferenceCount;
                await loadMessages(conversationId);
                
                // If we've reached a stable state (no more updates for 2 checks), stop polling
                if (referenceCheckCount > 2 && currentReferenceCount > 3) {
                  clearInterval(referenceInterval);
                }
              }
            } catch (error) {
              console.error('Error checking for reference updates:', error);
            }
          }, 1000);
          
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
              // Remove conversation from active set
              setActiveConversations(prev => {
                const newSet = new Set(prev);
                newSet.delete(conversationId);
                return newSet;
              });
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
    <>
      <Header />
      <div className="flex h-screen bg-gray-50 pt-14 sm:pt-16 overflow-x-hidden max-w-full" style={{ height: '100dvh' }}>
        {/* Sidebar */}
        <Sidebar
          conversations={conversations}
          currentConversation={currentConversation}
          onSelectConversation={setCurrentConversation}
          onNewConversation={createNewConversation}
          onDeleteConversation={deleteConversation}
          user={user}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          activeConversations={activeConversations}
        />

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative overflow-x-hidden max-w-full min-w-0">
          {/* Mobile Menu Button - Only show when sidebar is closed */}
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden fixed top-20 left-4 z-[60] p-2.5 bg-white rounded-lg shadow-md hover:shadow-lg active:scale-95 transition-all"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-4 py-4 sm:py-6 pt-20 lg:pt-4 pb-32">
          <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 w-full">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[60vh] px-4 text-center">
                <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 mb-3 animate-fade-in">CortxAI</h1>
                <p className="text-gray-600 text-base sm:text-lg animate-fade-in" style={{ animationDelay: '0.2s' }}>
                  Start a conversation by asking a medical research question
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input - Now fixed at bottom via ChatInput component */}
        <ChatInput onSend={sendMessage} sidebarOpen={sidebarOpen} />
      </div>
    </div>
    </>
  );
};

export default Chat;
