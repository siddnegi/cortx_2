import React, { useState } from 'react';
import type { Message } from '../types/index';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isLoading = message.content === 'loading' || message.content === '...' || message.content === 'Thinking...' || message.content === 'Processing query...';
  const [showAllReferences, setShowAllReferences] = useState(false);
  const [loadingMoreReferences, setLoadingMoreReferences] = useState(false);
  const [initialReferenceCount] = useState(message.references?.length || 0);
  const [activeCitationTooltip, setActiveCitationTooltip] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{top: number, left: number} | null>(null);
  const [tooltipJournal, setTooltipJournal] = useState<string>('');
  const [loadingStage, setLoadingStage] = useState(0);
  const activeCitationRef = React.useRef<HTMLAnchorElement | null>(null);

  const loadingStages = [
    'Preprocessing query',
    'Retrieving peer-reviewed research',
    'Reviewing data',
    'Prioritising evidence',
    'Bringing everything together'
  ];

  // Stage durations in milliseconds (last stage takes longest)
  const stageDurations = [2000, 2000, 2500, 3000, 8000]; // Last stage 8s (most time-consuming)

  // Update tooltip position on scroll to keep it anchored to citation
  React.useEffect(() => {
    const updateTooltipPosition = () => {
      if (activeCitationRef.current && activeCitationTooltip !== null) {
        const rect = activeCitationRef.current.getBoundingClientRect();
        setTooltipPosition({
          top: rect.top + window.scrollY - 60,
          left: rect.left + rect.width / 2
        });
      }
    };

    if (activeCitationTooltip !== null) {
      // Update on scroll
      window.addEventListener('scroll', updateTooltipPosition, true);
      return () => {
        window.removeEventListener('scroll', updateTooltipPosition, true);
      };
    }
  }, [activeCitationTooltip]);

  // Close citation tooltip when clicking anywhere on the screen
  React.useEffect(() => {
    const handleClickOutside = () => {
      if (activeCitationTooltip !== null) {
        setActiveCitationTooltip(null);
        activeCitationRef.current = null;
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [activeCitationTooltip]);

  // Progress through loading stages with variable timing
  React.useEffect(() => {
    if (isLoading) {
      setLoadingStage(0); // Always start from beginning
      
      const timeouts: number[] = [];
      
      // Schedule stage transitions
      let cumulativeDelay = 0;
      for (let i = 0; i < loadingStages.length - 1; i++) {
        cumulativeDelay += stageDurations[i];
        const timeout = setTimeout(() => {
          setLoadingStage(i + 1);
        }, cumulativeDelay);
        timeouts.push(timeout);
      }
      
      // Cleanup all timeouts
      return () => {
        timeouts.forEach(timeout => clearTimeout(timeout));
      };
    } else {
      setLoadingStage(0); // Reset when not loading
    }
  }, [isLoading]);

  const displayedReferences = showAllReferences 
    ? message.references 
    : message.references?.slice(0, 3);
  
  // Show "Show More" button only if we actually have more than 3 references
  const hasMoreReferences = message.references && message.references.length > 3;
  // Show loading state if we have exactly 3 and haven't checked for more yet
  const potentiallyHasMore = hasMoreReferences;

  // Check if new references were added
  React.useEffect(() => {
    if (message.references && message.references.length > initialReferenceCount) {
      setLoadingMoreReferences(false);
    }
  }, [message.references, initialReferenceCount]);

  const handleShowMore = () => {
    if (hasMoreReferences) {
      setShowAllReferences(!showAllReferences);
    }
  };

  return (
    <>
      {/* Global Tooltip - only one at a time */}
      {activeCitationTooltip !== null && tooltipPosition && (
        <div 
          className="fixed z-[9999] px-3 py-2 bg-gray-900 text-white text-xs rounded-lg max-w-[80vw] break-words text-center shadow-xl pointer-events-none"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${Math.max(16, Math.min(tooltipPosition.left, window.innerWidth - 16))}px`,
            transform: tooltipPosition.left < 100 ? 'translate(0, 0)' : 'translate(-50%, 0)'
          }}
        >
          <div className="flex items-center justify-center gap-1.5">
            <span>{tooltipJournal}</span>
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </div>
          {/* Arrow pointing down */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
      
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} relative`}>
        <div className={`${isUser ? 'max-w-[85%] sm:max-w-[75%]' : 'w-full max-w-full'}`}>
          {/* Message Bubble */}
        <div className={`message-bubble ${isUser ? 'message-user' : 'message-assistant'} text-sm sm:text-base`}>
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
            <span className="text-sm font-normal text-gray-700">
              {isUser ? 'You' : 'CortxAI'}
            </span>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-gray-900 text-sm font-medium">{loadingStages[loadingStage]}</span>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-p:my-2 prose-p:leading-7 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-strong:font-semibold prose-strong:text-black">
              <ReactMarkdown
                components={{
                  p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-gray-900" {...props} />,
                  h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-3 mt-6 text-black" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-xl font-bold mb-3 mt-5 text-black" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-lg font-bold mb-2 mt-4 text-black" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-gray-900" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-gray-900" {...props} />,
                  li: ({node, children, ...props}) => {
                    // Check if this list item contains nested lists
                    const hasNestedList = React.Children.toArray(children).some(
                      child => React.isValidElement(child) && (child.type === 'ul' || child.type === 'ol')
                    );
                    return (
                      <li className={`leading-relaxed ${hasNestedList ? 'mb-2' : ''}`} {...props}>
                        {children}
                      </li>
                    );
                  },
                  strong: ({node, ...props}) => <strong className="font-semibold text-black" {...props} />,
                  em: ({node, ...props}) => <em className="italic" {...props} />,
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 pl-4 py-2 my-4 italic text-gray-700" {...props} />,
                  code: ({node, inline, ...props}: any) => 
                    inline ? (
                      <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-black" {...props} />
                    ) : (
                      <code className="block bg-gray-100 p-3 rounded-lg text-sm font-mono overflow-x-auto my-3" {...props} />
                    ),
                  a: ({node, children, ...props}) => {
                    // Check if this is a citation link (format: [1], [2], etc.)
                    const childText = children?.toString() || '';
                    const isCitation = /^\[\d+\]$/.test(childText);
                    
                    if (isCitation) {
                      // Extract citation number
                      const citationNum = parseInt(childText.replace(/[\[\]]/g, ''));
                      const reference = message.references?.[citationNum - 1];
                      const journalName = reference?.journal || 'Journal information not available';
                      
                      return (
                        <a 
                          {...props} 
                          className="citation-link inline-flex items-center justify-center min-w-[24px] px-1 mx-0.5 text-sm font-bold text-blue-600 hover:text-blue-800 transition-all duration-200 hover:scale-110 no-underline cursor-pointer"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            // On mobile: first click shows tooltip, second click (when tooltip visible) navigates
                            if (window.innerWidth < 768) {
                              // If tooltip is already showing for this citation, let it navigate
                              if (activeCitationTooltip === citationNum) {
                                // Let the link navigate normally
                                setActiveCitationTooltip(null);
                                setTooltipPosition(null);
                                activeCitationRef.current = null;
                                return;
                              }
                              
                              // First click: show tooltip, prevent navigation
                              e.preventDefault();
                              e.stopPropagation();
                              
                              // Store reference to citation element
                              activeCitationRef.current = e.currentTarget;
                              
                              const rect = e.currentTarget.getBoundingClientRect();
                              setTooltipPosition({
                                top: rect.top + window.scrollY - 60, // 60px above citation
                                left: rect.left + rect.width / 2 // Center of citation
                              });
                              setTooltipJournal(journalName);
                              setActiveCitationTooltip(citationNum);
                            }
                          }}
                        >
                          {children}
                        </a>
                      );
                    }
                    
                    // Regular link
                    return <a {...props} className="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">{children}</a>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* References */}
          {!isUser && message.references && message.references.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                References ({message.references.length})
              </h4>
              <div className="space-y-3">
                {displayedReferences?.map((ref, index) => (
                  <div key={ref.id} className="text-sm bg-white p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors">
                    <div className="flex items-start gap-3">
                      <span className="text-blue-600 font-semibold text-sm">[{index + 1}]</span>
                      <div className="flex-1 min-w-0 space-y-2">
                        {/* Title */}
                        {ref.doi ? (
                          <a
                            href={ref.doi}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-gray-900 hover:text-gray-700 underline block transition-colors break-words"
                          >
                            {ref.title}
                          </a>
                        ) : (
                          <p className="font-medium text-gray-900 break-words">{ref.title}</p>
                        )}
                        
                        {/* Authors */}
                        <p className="text-gray-600 text-xs break-words leading-relaxed">{ref.authors}</p>
                        
                        {/* Journal Name */}
                        <p className="text-gray-700 text-xs font-medium break-words">{ref.journal}</p>
                        
                        {/* Date of Publication - below journal name */}
                        {(ref.date_of_publishing || ref.pub_date) && (
                          <p className="text-gray-500 text-xs">
                            {ref.date_of_publishing || ref.pub_date}
                          </p>
                        )}
                        
                        {/* Quartile, H-index, Citations */}
                        <div className="flex items-center flex-wrap gap-2 text-xs">
                          {ref.quartile && (
                            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded font-medium">
                              {ref.quartile}
                            </span>
                          )}
                          {ref.h_index && (
                            <span className="px-2 py-1 bg-green-50 text-green-700 rounded font-medium">
                              H-index: {ref.h_index}
                            </span>
                          )}
                          {ref.citations > 0 && (
                            <span className="px-2 py-1 bg-gray-50 text-gray-600 rounded font-medium">
                              {ref.citations} citations
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Show more/less button */}
                {potentiallyHasMore && (
                  <button
                    onClick={handleShowMore}
                    className="w-full py-2.5 px-4 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors flex items-center justify-center gap-2"
                    disabled={loadingMoreReferences && !hasMoreReferences}
                  >
                    {showAllReferences && hasMoreReferences ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                        Show less
                      </>
                    ) : hasMoreReferences ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                        Show {message.references!.length - 3} more references
                      </>
                    ) : loadingMoreReferences ? (
                      <>
                        <div className="flex gap-1">
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        Loading more references...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                        Show more references
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
};

export default ChatMessage;
