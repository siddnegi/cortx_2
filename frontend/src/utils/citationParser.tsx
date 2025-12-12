/**
 * Utility for parsing and rendering inline citations in text
 * Converts markdown-style citations [1](url) to superscript clickable links
 */

import React from 'react';

interface CitationMatch {
  fullMatch: string;
  number: string;
  url: string;
  index: number;
}

/**
 * Parse text for citation patterns like [1](url), [2](url), etc.
 * Returns array of citation matches with their positions
 */
export function parseCitations(text: string): CitationMatch[] {
  const citationRegex = /\[(\d+)\]\((https?:\/\/[^\)]+)\)/g;
  const matches: CitationMatch[] = [];
  let match;

  while ((match = citationRegex.exec(text)) !== null) {
    matches.push({
      fullMatch: match[0],
      number: match[1],
      url: match[2],
      index: match.index
    });
  }

  return matches;
}

/**
 * Convert text with citations to React elements
 * Citations are rendered as superscript links with hover tooltips
 * 
 * @param text Text with citation markers
 * @param onCitationClick Callback when citation is clicked, receives URL
 */
export function renderTextWithCitations(
  text: string, 
  onCitationClick?: (url: string) => void
): React.ReactNode[] {
  const citations = parseCitations(text);
  
  if (citations.length === 0) {
    return [text];
  }

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;

  citations.forEach((citation, idx) => {
    // Add text before citation
    if (citation.index > lastIndex) {
      elements.push(text.substring(lastIndex, citation.index));
    }

    // Add citation as superscript link
    elements.push(
      <sup key={`cite-${idx}`} className="citation-sup">
        <a
          href={citation.url}
          className="citation-link"
          title={citation.url}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onCitationClick) {
              onCitationClick(citation.url);
            }
          }}
        >
          {citation.number}
        </a>
      </sup>
    );

    lastIndex = citation.index + citation.fullMatch.length;
  });

  // Add remaining text
  if (lastIndex < text.length) {
    elements.push(text.substring(lastIndex));
  }

  return elements;
}

/**
 * Remove citation markers from text (for copying or plain text display)
 */
export function stripCitations(text: string): string {
  return text.replace(/\[\d+\]\(https?:\/\/[^\)]+\)/g, '');
}
