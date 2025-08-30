
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { StudyStats, StudySession } from '@/lib/types';
import { DEFAULT_STUDY_STATS } from '@/lib/constants';
import { loadFromLocalStorage, saveToLocalStorage, generateId, calculateReadingSpeed } from '@/lib/utils';

interface UseStudyStatsReturn {
  stats: StudyStats;
  currentSession: StudySession | null;
  startSession: () => void;
  endSession: (wordsRead: number, comprehensionScore?: number) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  updateWordsRead: (count: number) => void;
  resetStats: () => void;
  getSessionDuration: () => number;
  isSessionActive: boolean;
  sessionStartTime: Date | null;
}

const STORAGE_KEY = 'tts-study-stats';
const SESSIONS_KEY = 'tts-study-sessions';

export const useStudyStats = (): UseStudyStatsReturn => {
  const [stats, setStats] = useState<StudyStats>(DEFAULT_STUDY_STATS);
  const [currentSession, setCurrentSession] = useState<StudySession | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  
  const sessionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pauseTimeRef = useRef<number>(0);
  const totalPauseTimeRef = useRef<number>(0);

  // Load stats from localStorage on initialization
  useEffect(() => {
    const savedStats = loadFromLocalStorage(STORAGE_KEY, DEFAULT_STUDY_STATS);
    setStats(savedStats);
  }, []);

  // Save stats to localStorage whenever they change
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEY, stats);
  }, [stats]);

  // Get current session duration in seconds
  const getSessionDuration = useCallback((): number => {
    if (!currentSession?.startTime) return 0;
    
    const now = new Date().getTime();
    const startTime = currentSession.startTime.getTime();
    const elapsed = (now - startTime) / 1000;
    
    return Math.max(0, elapsed - totalPauseTimeRef.current);
  }, [currentSession]);

  // Start a new study session
  const startSession = useCallback(() => {
    const now = new Date();
    const newSession: StudySession = {
      id: generateId(),
      startTime: now,
      wordsRead: 0,
      sessionDuration: 0
    };
    
    setCurrentSession(newSession);
    setIsSessionActive(true);
    setSessionStartTime(now);
    totalPauseTimeRef.current = 0;
    pauseTimeRef.current = 0;
    
    // Update session duration every second
    sessionIntervalRef.current = setInterval(() => {
      setCurrentSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sessionDuration: getSessionDuration()
        };
      });
    }, 1000);
    
  }, [getSessionDuration]);

  // Pause the current session
  const pauseSession = useCallback(() => {
    if (!isSessionActive) return;
    
    setIsSessionActive(false);
    pauseTimeRef.current = Date.now();
    
    if (sessionIntervalRef.current) {
      clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = null;
    }
  }, [isSessionActive]);

  // Resume the current session
  const resumeSession = useCallback(() => {
    if (isSessionActive || !currentSession) return;
    
    setIsSessionActive(true);
    
    // Add pause time to total pause time
    if (pauseTimeRef.current > 0) {
      const pauseDuration = (Date.now() - pauseTimeRef.current) / 1000;
      totalPauseTimeRef.current += pauseDuration;
      pauseTimeRef.current = 0;
    }
    
    // Restart the interval
    sessionIntervalRef.current = setInterval(() => {
      setCurrentSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sessionDuration: getSessionDuration()
        };
      });
    }, 1000);
  }, [isSessionActive, currentSession, getSessionDuration]);

  // Update words read in current session
  const updateWordsRead = useCallback((count: number) => {
    if (!currentSession) return;
    
    setCurrentSession(prev => {
      if (!prev) return null;
      return {
        ...prev,
        wordsRead: count
      };
    });
  }, [currentSession]);

  // End the current session and update stats
  const endSession = useCallback((wordsRead: number, comprehensionScore?: number) => {
    if (!currentSession) return;
    
    const endTime = new Date();
    const sessionDuration = getSessionDuration();
    const readingSpeedWPM = calculateReadingSpeed(wordsRead, sessionDuration / 60);
    
    // Complete the session
    const completedSession: StudySession = {
      ...currentSession,
      endTime,
      wordsRead,
      sessionDuration,
      comprehensionScore
    };
    
    // Save session to history
    const savedSessions = loadFromLocalStorage<StudySession[]>(SESSIONS_KEY, []);
    savedSessions.push(completedSession);
    saveToLocalStorage(SESSIONS_KEY, savedSessions);
    
    // Update global stats
    setStats(prevStats => {
      const newTotalTime = prevStats.totalSessionTime + sessionDuration;
      const newTotalWords = prevStats.totalWordsRead + wordsRead;
      const newSessionsCompleted = prevStats.sessionsCompleted + 1;
      
      // Calculate streak
      const today = new Date().toDateString();
      const lastStudyDate = prevStats.lastStudyDate;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      let newStreak = prevStats.currentStreak;
      if (!lastStudyDate) {
        newStreak = 1;
      } else if (lastStudyDate === today) {
        // Same day, no change to streak
        newStreak = prevStats.currentStreak;
      } else if (lastStudyDate === yesterday.toDateString()) {
        // Consecutive day
        newStreak = prevStats.currentStreak + 1;
      } else {
        // Streak broken
        newStreak = 1;
      }
      
      // Update comprehension average
      const prevComprehensionTotal = prevStats.comprehensionAverage * (prevStats.sessionsCompleted || 1);
      const newComprehensionScore = comprehensionScore || prevStats.comprehensionAverage;
      const newComprehensionAverage = newSessionsCompleted > 0 
        ? (prevComprehensionTotal + newComprehensionScore) / newSessionsCompleted
        : newComprehensionScore;
      
      return {
        ...prevStats,
        totalSessionTime: newTotalTime,
        totalWordsRead: newTotalWords,
        averageReadingSpeed: calculateReadingSpeed(newTotalWords, newTotalTime / 60),
        currentStreak: newStreak,
        longestStreak: Math.max(prevStats.longestStreak, newStreak),
        sessionsCompleted: newSessionsCompleted,
        comprehensionAverage: newComprehensionAverage,
        lastStudyDate: today
      };
    });
    
    // Clean up
    if (sessionIntervalRef.current) {
      clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = null;
    }
    
    setCurrentSession(null);
    setIsSessionActive(false);
    setSessionStartTime(null);
    totalPauseTimeRef.current = 0;
    pauseTimeRef.current = 0;
  }, [currentSession, getSessionDuration]);

  // Reset all stats
  const resetStats = useCallback(() => {
    setStats(DEFAULT_STUDY_STATS);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SESSIONS_KEY);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sessionIntervalRef.current) {
        clearInterval(sessionIntervalRef.current);
      }
    };
  }, []);

  return {
    stats,
    currentSession,
    startSession,
    endSession,
    pauseSession,
    resumeSession,
    updateWordsRead,
    resetStats,
    getSessionDuration,
    isSessionActive,
    sessionStartTime
  };
};
