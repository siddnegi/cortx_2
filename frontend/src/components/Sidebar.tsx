import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Conversation, User } from '../types/index';

interface SidebarProps {
  conversations: Conversation[];
  currentConversation: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  user: User | null;
  isOpen: boolean;
  onToggle: () => void;
  activeConversations?: Set<string>; // Conversations with pending tasks
}

const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  currentConversation,
  onSelectConversation,
  onNewConversation,
  user,
  isOpen,
  onToggle,
  activeConversations = new Set(),
}) => {
  const navigate = useNavigate();
  return (
    <>
      {/* Invisible Overlay for closing sidebar on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed lg:relative inset-y-0 left-0 z-50 pt-14 sm:pt-16 lg:pt-0
          w-[85vw] sm:w-80 max-w-sm bg-white border-r border-gray-200
          transform transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}
      >
        {/* Header */}
        <div className="p-3 sm:p-4 border-b border-gray-200">
          <button
            onClick={() => {
              onNewConversation();
              if (isOpen && window.innerWidth < 1024) {
                onToggle();
              }
            }}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm sm:text-base active:scale-95 transition-transform"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Conversation
          </button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-2 sm:p-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 sm:px-3">
            Recent Conversations
          </h3>
          
          {conversations.length === 0 ? (
            <div className="text-center py-8 px-4">
              <p className="text-sm text-gray-500">No conversations yet</p>
              <p className="text-xs text-gray-400 mt-1">Start a new conversation to begin</p>
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => {
                const isActive = activeConversations.has(conv.id);
                return (
                <div
                  key={conv.id}
                  className={`
                    group relative flex items-center gap-3 p-3 rounded-lg cursor-pointer
                    ${currentConversation === conv.id
                      ? 'bg-gray-100 border border-gray-300'
                      : 'hover:bg-gray-50'
                    }
                  `}
                  onClick={() => {
                    onSelectConversation(conv.id);
                    if (isOpen && window.innerWidth < 1024) {
                      onToggle();
                    }
                  }}
                >
                  {/* Blue dot indicator for active conversations */}
                  {isActive && (
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  )}
                  <div className="flex-1 min-w-0" style={{ marginLeft: isActive ? '8px' : '0' }}>
                    <p className={`
                      text-sm font-medium truncate
                      ${currentConversation === conv.id ? 'text-black' : 'text-gray-900'}
                    `}>
                      {conv.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {new Date(conv.created_at || conv.updated_at).toLocaleDateString('en-IN', { 
                        month: 'short', 
                        day: 'numeric',
                        year: new Date(conv.created_at || conv.updated_at).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
                        timeZone: 'Asia/Kolkata'
                      })} | {conv.message_count} {conv.message_count === 1 ? 'message' : 'messages'}
                    </p>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          {user && (
            <div 
              className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
              onClick={() => navigate('/settings')}
            >
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-black font-semibold">
                  {user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.full_name}</p>
                <p className="text-xs text-gray-500 truncate">{user.specialty}</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
