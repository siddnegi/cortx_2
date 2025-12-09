import { useRef, useCallback } from 'react';

interface StreamingOptions {
  onStart?: () => void;
  onContent?: (chunk: string) => void;
  onReference?: (reference: any) => void;
  onDone?: (messageId: string, timing: any) => void;
  onError?: (error: string) => void;
  baseURL: string;
  token: string;
}

export const useStreamingQuery = () => {
  const activeStreamsRef = useRef<Map<string, AbortController>>(new Map());

  const sendStreamingQuery = useCallback(
    async (conversationId: string, query: string, options: StreamingOptions) => {
      const { baseURL, token, onStart, onContent, onReference, onDone, onError } = options;

      // Abort any existing stream for this conversation
      const existingController = activeStreamsRef.current.get(conversationId);
      if (existingController) {
        existingController.abort();
      }

      // Create new AbortController
      const abortController = new AbortController();
      activeStreamsRef.current.set(conversationId, abortController);

      try {
        if (onStart) onStart();

        const response = await fetch(`${baseURL}/api/conversations/${conversationId}/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ query }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error('Response body is not readable');
        }

        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log('Stream complete');
            break;
          }

          // Decode the chunk
          buffer += decoder.decode(value, { stream: true });

          // Split by lines (SSE format)
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6)); // Remove 'data: ' prefix

                switch (data.type) {
                  case 'start':
                    console.log('Stream started:', data.timestamp);
                    break;

                  case 'user_message_saved':
                    console.log('User message saved:', data.id);
                    break;

                  case 'content':
                    if (onContent) onContent(data.chunk);
                    break;

                  case 'content_done':
                    console.log('Content streaming done:', data.time, 's');
                    break;

                  case 'processing':
                    console.log('Processing stage:', data.stage);
                    break;

                  case 'links_extracted':
                    console.log(`Extracted ${data.count} links in ${data.time}s`);
                    break;

                  case 'reference':
                    if (onReference) onReference(data.data);
                    break;

                  case 'metadata_done':
                    console.log(`Fetched ${data.count} references in ${data.time}s`);
                    break;

                  case 'summary_done':
                    console.log(`Summary generated in ${data.time}s`);
                    break;

                  case 'done':
                    console.log('Stream complete:', data.timing);
                    if (onDone) onDone(data.message_id, data.timing);
                    break;

                  case 'error':
                    console.error('Stream error:', data.message);
                    if (onError) onError(data.message);
                    break;

                  default:
                    console.log('Unknown event type:', data.type);
                }
              } catch (error) {
                console.error('Failed to parse SSE data:', error);
              }
            }
          }
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log('Stream aborted');
        } else {
          console.error('Stream error:', error);
          if (onError) {
            onError(error.message || 'Connection error. Please try again.');
          }
        }
      } finally {
        activeStreamsRef.current.delete(conversationId);
      }

      // Return cleanup function
      return () => {
        abortController.abort();
        activeStreamsRef.current.delete(conversationId);
      };
    },
    []
  );

  const closeAllStreams = useCallback(() => {
    activeStreamsRef.current.forEach((controller) => controller.abort());
    activeStreamsRef.current.clear();
  }, []);

  return {
    sendStreamingQuery,
    closeAllStreams,
  };
};
