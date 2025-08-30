
// Core Types for TTS Study Tool
export interface StudySession {
  id: string;
  startTime: Date;
  endTime?: Date;
  wordsRead: number;
  sessionDuration: number;
  comprehensionScore?: number;
}

export interface StudyStats {
  totalSessionTime: number;
  totalWordsRead: number;
  averageReadingSpeed: number;
  currentStreak: number;
  longestStreak: number;
  sessionsCompleted: number;
  comprehensionAverage: number;
  lastStudyDate?: string;
}

export interface StudyNote {
  id: string;
  text: string;
  timestamp: number;
  wordPosition?: number;
  createdAt: Date;
}

export interface TextDocument {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  lastPosition: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentPosition: number;
  speed: number;
  volume: number;
  currentWordIndex: number;
}

export interface HumeConfig {
  apiKey: string;
  voiceId?: string;
  speed?: number;
  pitch?: number;
  emotion?: string;
}

export interface AudioVisualizerData {
  frequencies: number[];
  amplitude: number;
  isActive: boolean;
}

export interface BookmarkItem {
  id: string;
  documentId: string;
  position: number;
  note?: string;
  createdAt: Date;
}

export type ThemeMode = 'light' | 'dark';
export type ReadingMode = 'normal' | 'zen';

// User Management Types
export interface User {
  id: string;
  name: string;
  email?: string;
  createdAt: Date;
  lastActiveAt: Date;
}

export interface UserDocument {
  id: string;
  userId: string;
  title: string;
  content: string;
  originalFileName?: string;
  fileType: 'pdf' | 'docx' | 'doc' | 'pptx' | 'ppt' | 'txt' | 'paste';
  wordCount: number;
  uploadedAt: Date;
  lastAccessedAt: Date;
}

// File Upload Types
export interface FileUploadResult {
  success: boolean;
  content?: string;
  title?: string;
  error?: string;
  fileType?: string;
}

// App States
export type AppView = 'dashboard' | 'study' | 'library';
