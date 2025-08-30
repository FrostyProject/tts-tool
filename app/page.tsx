
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, BookOpen, StickyNote, ArrowLeft, Moon, Sun, HelpCircle } from 'lucide-react';

// Components
import { MinimalDashboard } from '@/components/minimal-dashboard';
import { StudyStats } from '@/components/study-stats';
import { ReadingCard } from '@/components/reading-card';
import { FloatingControls } from '@/components/floating-controls';
import { ProgressRing } from '@/components/progress-ring';
import { NotesSidebar } from '@/components/notes-sidebar';
import { VoiceVisualization } from '@/components/voice-visualization';
import { ZenToggle } from '@/components/zen-toggle';

// Hooks
import { useUserManagement } from '@/hooks/use-user-management';
import { useTextToSpeech } from '@/hooks/use-text-to-speech';
import { useWordHighlight } from '@/hooks/use-word-highlight';
import { useStudyStats } from '@/hooks/use-study-stats';

// Types and Constants
import type { StudyNote, BookmarkItem, UserDocument, ThemeMode, AppView } from '@/lib/types';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';
import { loadFromLocalStorage, saveToLocalStorage, generateId } from '@/lib/utils';

export default function TTSStudyTool() {
  // User and document management
  const userManagement = useUserManagement();
  const { user, documents, setUser, addDocument, updateDocument, deleteDocument } = userManagement;

  // App state
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [currentDocument, setCurrentDocument] = useState<UserDocument | null>(null);
  const [isZenMode, setIsZenMode] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  
  // UI state
  const [showNotes, setShowNotes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Study session management
  const studyStats = useStudyStats();
  const { 
    stats, 
    currentSession, 
    startSession, 
    endSession, 
    updateWordsRead, 
    getSessionDuration,
    isSessionActive 
  } = studyStats;

  // Text-to-speech functionality
  const textToSpeech = useTextToSpeech({
    onWordHighlight: (wordIndex: number) => {
      if (currentDocument) {
        wordHighlight.setCurrentWordIndex(wordIndex);
        updateWordsRead(wordIndex + 1);
      }
    },
    onPlaybackEnd: () => {
      if (currentSession && currentDocument) {
        endSession(wordHighlight.totalWords, 85); // Mock comprehension score
      }
    },
    onError: (errorMsg: string) => {
      setError(errorMsg);
    }
  });

  // Word highlighting
  const wordHighlight = useWordHighlight(currentDocument?.content || '', {
    onWordChange: (wordIndex: number) => {
      // Additional logic when word changes
    }
  });

  // Load saved data on mount
  useEffect(() => {
    const savedNotes = loadFromLocalStorage<StudyNote[]>('tts-notes', []);
    const savedBookmarks = loadFromLocalStorage<BookmarkItem[]>('tts-bookmarks', []);
    const savedTheme = loadFromLocalStorage<ThemeMode>('tts-theme', 'light');
    
    setNotes(savedNotes);
    setBookmarks(savedBookmarks);
    setThemeMode(savedTheme);
  }, []);

  // Save notes and bookmarks when they change
  useEffect(() => {
    saveToLocalStorage('tts-notes', notes);
  }, [notes]);

  useEffect(() => {
    saveToLocalStorage('tts-bookmarks', bookmarks);
  }, [bookmarks]);

  // Update text highlighting when document changes
  useEffect(() => {
    if (currentDocument) {
      wordHighlight.setSourceText(currentDocument.content);
      // Update document last accessed time
      updateDocument(currentDocument.id, { lastAccessedAt: new Date() });
    }
  }, [currentDocument, wordHighlight, updateDocument]);

  // Keyboard shortcuts (only in study mode)
  useEffect(() => {
    if (currentView !== 'study') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in input/textarea
      if ((event.target as HTMLElement).tagName === 'INPUT' || 
          (event.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }

      switch (event.key) {
        case KEYBOARD_SHORTCUTS.PLAY_PAUSE:
          event.preventDefault();
          handlePlayPause();
          break;
        case KEYBOARD_SHORTCUTS.REWIND:
          event.preventDefault();
          handleRewind();
          break;
        case KEYBOARD_SHORTCUTS.FAST_FORWARD:
          event.preventDefault();
          handleFastForward();
          break;
        case KEYBOARD_SHORTCUTS.TOGGLE_NOTES:
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            setShowNotes(!showNotes);
          }
          break;
        case KEYBOARD_SHORTCUTS.TOGGLE_ZEN:
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            setIsZenMode(!isZenMode);
          }
          break;
        case KEYBOARD_SHORTCUTS.BOOKMARK:
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            handleAddBookmark();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentView, showNotes, isZenMode, currentDocument]);

  // Handlers
  const handleUserSetup = useCallback((newUser: typeof user) => {
    if (newUser) {
      setUser(newUser);
      setCurrentView('dashboard');
    }
  }, [setUser]);

  const handleDocumentSelect = useCallback((document: UserDocument) => {
    setCurrentDocument(document);
    setCurrentView('study');
    wordHighlight.resetHighlight();
    textToSpeech.stop();
  }, [wordHighlight, textToSpeech]);

  const handleDocumentAdd = useCallback((document: UserDocument) => {
    addDocument(document);
  }, [addDocument]);

  const handleDocumentDelete = useCallback((documentId: string) => {
    deleteDocument(documentId);
    if (currentDocument && currentDocument.id === documentId) {
      setCurrentDocument(null);
      setCurrentView('dashboard');
    }
  }, [deleteDocument, currentDocument]);

  const handleBackToDashboard = useCallback(() => {
    textToSpeech.stop();
    if (currentSession) {
      endSession(wordHighlight.currentWordIndex, 75);
    }
    setCurrentDocument(null);
    setCurrentView('dashboard');
    setIsZenMode(false);
    setShowNotes(false);
  }, [textToSpeech, currentSession, endSession, wordHighlight]);

  const handlePlayPause = useCallback(() => {
    if (!currentDocument) return;

    if (textToSpeech.playbackState.isPlaying && !textToSpeech.playbackState.isPaused) {
      textToSpeech.pause();
      studyStats.pauseSession();
    } else {
      // Start session if not active
      if (!isSessionActive && !currentSession) {
        startSession();
      } else if (!isSessionActive && currentSession) {
        studyStats.resumeSession();
      }
      
      textToSpeech.speak(currentDocument.content, wordHighlight.currentWordIndex);
    }
  }, [textToSpeech, currentDocument, wordHighlight.currentWordIndex, isSessionActive, currentSession, startSession, studyStats]);

  const handleStop = useCallback(() => {
    textToSpeech.stop();
    wordHighlight.resetHighlight();
    if (currentSession) {
      endSession(wordHighlight.currentWordIndex, 75);
    }
  }, [textToSpeech, wordHighlight, currentSession, endSession]);

  const handleRewind = useCallback(() => {
    const newIndex = Math.max(0, wordHighlight.currentWordIndex - 10);
    wordHighlight.setCurrentWordIndex(newIndex);
  }, [wordHighlight]);

  const handleFastForward = useCallback(() => {
    const newIndex = Math.min(wordHighlight.totalWords - 1, wordHighlight.currentWordIndex + 10);
    wordHighlight.setCurrentWordIndex(newIndex);
  }, [wordHighlight]);

  const handleAddNote = useCallback((noteData: Omit<StudyNote, 'id' | 'createdAt'>) => {
    const newNote: StudyNote = {
      ...noteData,
      id: generateId(),
      createdAt: new Date()
    };
    setNotes(prev => [newNote, ...prev]);
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
  }, []);

  const handleAddBookmark = useCallback((bookmarkData?: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
    if (!currentDocument) return;

    const baseBookmarkData = bookmarkData || {
      documentId: currentDocument.id,
      position: wordHighlight.currentWordIndex,
      note: `Bookmark at word ${wordHighlight.currentWordIndex + 1}`
    };
    
    const bookmark: BookmarkItem = {
      ...baseBookmarkData,
      id: generateId(),
      createdAt: new Date()
    };
    
    setBookmarks(prev => [bookmark, ...prev]);
  }, [currentDocument, wordHighlight.currentWordIndex]);

  // Show loading state while user data is loading
  if (userManagement.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your study environment...</p>
        </div>
      </div>
    );
  }

  // Show dashboard if no user or if in dashboard view
  if (!user || currentView === 'dashboard') {
    return (
      <MinimalDashboard
        user={user}
        documents={documents}
        onUserSetup={handleUserSetup}
        onDocumentSelect={handleDocumentSelect}
        onDocumentAdd={handleDocumentAdd}
        onDocumentDelete={handleDocumentDelete}
      />
    );
  }

  // Show study interface if document is selected
  if (currentView === 'study' && currentDocument) {
    return (
      <div className={`min-h-screen transition-all duration-500 ${isZenMode ? 'zen-mode' : ''}`}>
        {/* Header */}
        <AnimatePresence>
          {!isZenMode && (
            <motion.header
              initial={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-sm"
            >
              <div className="max-w-6xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={handleBackToDashboard}
                      className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-colors text-gray-700"
                      title="Back to dashboard"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-gray-900">{currentDocument.title}</h1>
                      <p className="text-sm text-gray-600">
                        {currentDocument.wordCount.toLocaleString()} words • {currentDocument.fileType.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {/* Theme toggle */}
                    <button
                      onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
                      className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-colors text-gray-700"
                      title={`Switch to ${themeMode === 'light' ? 'dark' : 'light'} mode`}
                    >
                      {themeMode === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                    </button>

                    {/* Notes toggle */}
                    <button
                      onClick={() => setShowNotes(!showNotes)}
                      className={`p-2.5 rounded-xl transition-colors ${
                        showNotes 
                          ? 'bg-primary/20 text-primary' 
                          : 'bg-gray-100/80 hover:bg-gray-200/80 text-gray-700'
                      }`}
                      title="Toggle notes sidebar"
                    >
                      <StickyNote size={18} />
                    </button>

                    {/* Settings */}
                    <button
                      onClick={() => setShowSettings(!showSettings)}
                      className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-colors text-gray-700"
                      title="Settings"
                    >
                      <Settings size={18} />
                    </button>

                    {/* Help */}
                    <button
                      className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-colors text-gray-700"
                      title="Keyboard shortcuts: Space (play/pause), Ctrl+N (notes), Ctrl+Z (zen mode)"
                    >
                      <HelpCircle size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">
          {/* Study Stats */}
          <StudyStats stats={stats} isZenMode={isZenMode} />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Left Column - Progress & Voice Visualization */}
            <AnimatePresence>
              {!isZenMode && (
                <motion.div
                  initial={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="lg:col-span-1 space-y-6"
                >
                  {/* Progress Ring */}
                  <ProgressRing
                    progress={wordHighlight.progress}
                    currentWordIndex={wordHighlight.currentWordIndex}
                    totalWords={wordHighlight.totalWords}
                    sessionDuration={getSessionDuration()}
                    readingSpeed={stats.averageReadingSpeed}
                    isPlaying={textToSpeech.playbackState.isPlaying && !textToSpeech.playbackState.isPaused}
                    isZenMode={isZenMode}
                  />

                  {/* Voice Visualization */}
                  <VoiceVisualization
                    audioData={textToSpeech.audioData}
                    isPlaying={textToSpeech.playbackState.isPlaying && !textToSpeech.playbackState.isPaused}
                    isZenMode={isZenMode}
                  />

                  {/* Zen Mode Toggle */}
                  <ZenToggle
                    isZenMode={isZenMode}
                    onToggle={() => setIsZenMode(!isZenMode)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center Column - Reading Card */}
            <div className={`transition-all duration-500 ${isZenMode ? 'lg:col-span-4' : 'lg:col-span-3'}`}>
              <ReadingCard
                content={currentDocument.content}
                highlightedContent={wordHighlight.highlightedText}
                currentWordIndex={wordHighlight.currentWordIndex}
                totalWords={wordHighlight.totalWords}
                isZenMode={isZenMode}
                onContentChange={() => {}} // Read-only for uploaded documents
              />
            </div>
          </div>

          {/* Error Display */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-20 right-4 max-w-md p-4 bg-red-50/90 backdrop-blur-sm border border-red-200/50 rounded-xl shadow-lg z-40"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-red-900">Error</h4>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-400 hover:text-red-600 ml-2"
                  >
                    ×
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Floating Controls */}
        <FloatingControls
          playbackState={textToSpeech.playbackState}
          onPlay={handlePlayPause}
          onPause={textToSpeech.pause}
          onStop={handleStop}
          onRewind={handleRewind}
          onFastForward={handleFastForward}
          onSpeedChange={textToSpeech.setSpeed}
          onVolumeChange={textToSpeech.setVolume}
          isLoading={textToSpeech.isLoading}
          error={textToSpeech.error}
          disabled={!currentDocument}
          isZenMode={isZenMode}
        />

        {/* Notes Sidebar */}
        <NotesSidebar
          isOpen={showNotes}
          onClose={() => setShowNotes(false)}
          notes={notes}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          currentWordIndex={wordHighlight.currentWordIndex}
          sessionDuration={getSessionDuration()}
          bookmarks={bookmarks}
          onAddBookmark={handleAddBookmark}
        />

        {/* Settings Modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowSettings(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white/95 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl max-w-md w-full p-6 space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-gray-900">Settings</h3>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </div>

                {/* Hume AI Configuration */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Hume AI Configuration</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        API Key
                      </label>
                      <input
                        type="password"
                        value={textToSpeech.humeConfig.apiKey}
                        onChange={(e) => textToSpeech.updateHumeConfig({ apiKey: e.target.value })}
                        placeholder="Enter your Hume AI API key"
                        className="w-full p-3 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                    <div className="text-xs text-gray-600 bg-blue-50/50 p-3 rounded-lg">
                      <strong>Voice ID:</strong> {textToSpeech.humeConfig.voiceId} (TikTok Fashion Influencer)
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 bg-blue-50/50 p-3 rounded-lg">
                    <strong>Note:</strong> Your API key is pre-configured and ready to use! The app uses the official Hume AI SDK with your TikTok fashion influencer voice. 
                    If you need to update the API key, you can change it above. The app will fall back to browser speech synthesis if the API key is invalid.
                  </div>
                </div>

                {/* Keyboard Shortcuts */}
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Keyboard Shortcuts</h4>
                  <div className="text-sm space-y-2 text-gray-600">
                    <div className="flex justify-between">
                      <span>Play/Pause</span>
                      <kbd className="bg-gray-100 px-2 py-1 rounded">Space</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Toggle Notes</span>
                      <kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl+N</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Zen Mode</span>
                      <kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl+Z</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Add Bookmark</span>
                      <kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl+B</kbd>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Zen Mode Overlay */}
        <AnimatePresence>
          {isZenMode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-4 right-4 z-40 flex gap-2"
            >
              <button
                onClick={handleBackToDashboard}
                className="p-2.5 rounded-xl bg-white/80 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/90 transition-colors text-gray-700"
                title="Back to dashboard"
              >
                <ArrowLeft size={18} />
              </button>
              <ZenToggle
                isZenMode={isZenMode}
                onToggle={() => setIsZenMode(!isZenMode)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Fallback to dashboard
  return (
    <MinimalDashboard
      user={user}
      documents={documents}
      onUserSetup={handleUserSetup}
      onDocumentSelect={handleDocumentSelect}
      onDocumentAdd={handleDocumentAdd}
      onDocumentDelete={handleDocumentDelete}
    />
  );
}
