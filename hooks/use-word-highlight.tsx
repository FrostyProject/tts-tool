
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

interface UseWordHighlightOptions {
  onWordChange?: (wordIndex: number) => void;
  highlightClassName?: string;
}

interface UseWordHighlightReturn {
  currentWordIndex: number;
  highlightedText: string;
  setCurrentWordIndex: (index: number) => void;
  resetHighlight: () => void;
  setSourceText: (text: string) => void;
  words: string[];
  totalWords: number;
  progress: number;
}

export const useWordHighlight = (
  initialText: string = '',
  options: UseWordHighlightOptions = {}
): UseWordHighlightReturn => {
  const { onWordChange, highlightClassName = 'bg-primary/20 text-primary font-semibold' } = options;
  
  const [sourceText, setSourceTextState] = useState(initialText);
  const [currentWordIndex, setCurrentWordIndexState] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [highlightedText, setHighlightedText] = useState('');
  
  const wordsRef = useRef<string[]>([]);

  // Parse text into words and preserve spacing/punctuation
  const parseTextIntoWords = useCallback((text: string) => {
    if (!text?.trim()) return [];
    
    // Split on word boundaries while preserving spaces and punctuation
    const matches = text.match(/\S+|\s+/g) || [];
    const wordOnlyMatches = text.match(/\S+/g) || [];
    
    wordsRef.current = wordOnlyMatches;
    return matches;
  }, []);

  // Set source text and parse words
  const setSourceText = useCallback((text: string) => {
    setSourceTextState(text);
    const parsedTokens = parseTextIntoWords(text);
    setWords(parsedTokens);
    setCurrentWordIndexState(0);
  }, [parseTextIntoWords]);

  // Set current word index with validation
  const setCurrentWordIndex = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, wordsRef.current.length - 1));
    setCurrentWordIndexState(clampedIndex);
    onWordChange?.(clampedIndex);
  }, [onWordChange]);

  // Reset highlight to beginning
  const resetHighlight = useCallback(() => {
    setCurrentWordIndex(0);
  }, [setCurrentWordIndex]);

  // Generate highlighted text
  useEffect(() => {
    if (!words.length || !sourceText) {
      setHighlightedText(sourceText);
      return;
    }

    let highlighted = '';
    let wordIndex = 0;
    
    for (let i = 0; i < words.length; i++) {
      const token = words[i];
      
      // Check if this token is a word (not just whitespace)
      if (/\S/.test(token)) {
        if (wordIndex === currentWordIndex) {
          highlighted += `<span class="${highlightClassName}" data-word-index="${wordIndex}">${token}</span>`;
        } else {
          highlighted += token;
        }
        wordIndex++;
      } else {
        highlighted += token;
      }
    }
    
    setHighlightedText(highlighted);
  }, [words, currentWordIndex, highlightClassName, sourceText]);

  // Calculate progress
  const progress = wordsRef.current.length > 0 
    ? Math.min((currentWordIndex / wordsRef.current.length) * 100, 100)
    : 0;

  // Initialize with initial text
  useEffect(() => {
    if (initialText && !sourceText) {
      setSourceText(initialText);
    }
  }, [initialText, sourceText, setSourceText]);

  return {
    currentWordIndex,
    highlightedText,
    setCurrentWordIndex,
    resetHighlight,
    setSourceText,
    words: wordsRef.current,
    totalWords: wordsRef.current.length,
    progress
  };
};
