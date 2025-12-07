import React from 'react';
import type { Message } from '../types/index';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isLoading = message.content === '...';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-3xl ${isUser ? 'w-full' : 'w-full'}`}>
        {/* Message Bubble */}
        <div className={`message-bubble ${isUser ? 'message-user' : 'message-assistant'}`}>
          {/* Role Badge */}
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              isUser ? 'bg-black' : 'bg-gray-700'
            }`}>
              {isUser ? (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700">
              {isUser ? 'You' : 'Cortx AI'}
            </span>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center gap-2 text-gray-600">
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Researching medical literature...</span>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}

          {/* References */}
          {!isUser && message.references && message.references.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">
                📚 References ({message.references.length})
              </h4>
              <div className="space-y-3">
                {message.references.slice(0, 3).map((ref, index) => (
                  <div key={ref.id} className="text-sm bg-white p-3 rounded-lg border border-gray-200">
                    <div className="flex items-start gap-2">
                      <span className="text-black font-semibold">[{index + 1}]</span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-1">{ref.title}</p>
                        <p className="text-gray-600 text-xs mb-1">{ref.authors}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="font-medium">{ref.journal}</span>
                          {ref.quartile && (
                            <span className="px-2 py-0.5 bg-gray-100 text-black rounded">
                              {ref.quartile}
                            </span>
                          )}
                          <span>• {ref.citations} citations</span>
                          {ref.doi && (
                            <a
                              href={ref.doi}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-black hover:underline"
                            >
                              DOI
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {message.references.length > 3 && (
                  <p className="text-sm text-gray-600 italic">
                    +{message.references.length - 3} more references
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Timing Info */}
          {!isUser && message.timing && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <details className="text-xs text-gray-500">
                <summary className="cursor-pointer hover:text-gray-700">
                  ⏱️ Performance: {message.timing.total.toFixed(1)}s total
                </summary>
                <div className="mt-2 space-y-1 pl-4">
                  <div>Gemini Query: {message.timing.gemini_query.toFixed(2)}s</div>
                  <div>Metadata Fetch: {message.timing.metadata_fetch.toFixed(2)}s</div>
                  <div>DeepSeek Summary: {message.timing.deepseek_summary.toFixed(2)}s</div>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
