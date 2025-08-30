
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { StudyStats, StudySession, StudyNote, TextDocument } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Utility functions for the TTS Study Tool
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export const calculateReadingSpeed = (wordsRead: number, timeInMinutes: number): number => {
  if (timeInMinutes === 0) return 0;
  return Math.round(wordsRead / timeInMinutes);
};

export const parseTextIntoWords = (text: string): string[] => {
  return text.split(/\s+/).filter(word => word.length > 0);
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const saveToLocalStorage = (key: string, data: any): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
};

export const exportNotesToText = (notes: StudyNote[]): string => {
  return notes.map(note => 
    `[${new Date(note.createdAt).toLocaleString()}] ${note.text}`
  ).join('\n\n');
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

export const calculateProgress = (currentPosition: number, totalWords: number): number => {
  if (totalWords === 0) return 0;
  return Math.min(Math.max((currentPosition / totalWords) * 100, 0), 100);
};

export const estimateReadingTime = (wordCount: number, wordsPerMinute: number = 200): number => {
  return Math.ceil(wordCount / wordsPerMinute);
};

export const isValidUrl = (string: string): boolean => {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
};

export const sanitizeHtml = (text: string): string => {
  const temp = document.createElement('div');
  temp.textContent = text;
  return temp.innerHTML;
};

// File processing utilities
export const extractTextFromFile = async (file: File): Promise<{content: string; title: string}> => {
  const fileType = file.type;
  const fileName = file.name;
  const title = fileName.replace(/\.[^/.]+$/, ''); // Remove file extension

  if (fileType === 'text/plain') {
    const text = await file.text();
    return { content: text, title };
  }

  if (fileType === 'application/pdf') {
    // For PDF files, we need to use a library like pdf-parse
    // For now, return a placeholder - in production, you'd implement PDF parsing
    return { 
      content: 'PDF content extraction is not yet implemented. Please paste your text manually or use a text file.', 
      title 
    };
  }

  if (fileType.includes('word') || fileType.includes('document')) {
    // For Word documents, we need to use a library like mammoth
    // For now, return a placeholder - in production, you'd implement Word parsing
    return { 
      content: 'Word document content extraction is not yet implemented. Please paste your text manually or use a text file.', 
      title 
    };
  }

  if (fileType.includes('presentation') || fileType.includes('powerpoint')) {
    // For PowerPoint files, we need to use a library for parsing
    // For now, return a placeholder - in production, you'd implement PPT parsing
    return { 
      content: 'PowerPoint content extraction is not yet implemented. Please paste your text manually or use a text file.', 
      title 
    };
  }

  throw new Error(`Unsupported file type: ${fileType}`);
};

export const validateFileType = (file: File): boolean => {
  const allowedTypes = [
    'text/plain',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint'
  ];
  
  return allowedTypes.includes(file.type);
};

export const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

// User management utilities
export const createUser = (name: string, email?: string): import('./types').User => {
  return {
    id: generateId(),
    name,
    email,
    createdAt: new Date(),
    lastActiveAt: new Date()
  };
};

export const createUserDocument = (
  userId: string, 
  title: string, 
  content: string, 
  fileType: import('./types').UserDocument['fileType'],
  originalFileName?: string
): import('./types').UserDocument => {
  return {
    id: generateId(),
    userId,
    title,
    content,
    originalFileName,
    fileType,
    wordCount: parseTextIntoWords(content).length,
    uploadedAt: new Date(),
    lastAccessedAt: new Date()
  };
};
