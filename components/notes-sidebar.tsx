
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  StickyNote, 
  Plus, 
  X, 
  Download, 
  Trash2, 
  Clock, 
  Search,
  BookmarkPlus,
  Filter
} from 'lucide-react';
import type { StudyNote, BookmarkItem } from '@/lib/types';
import { formatDuration, generateId, exportNotesToText } from '@/lib/utils';

interface NotesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  notes: StudyNote[];
  onAddNote: (note: Omit<StudyNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (noteId: string) => void;
  currentWordIndex: number;
  sessionDuration: number;
  bookmarks?: BookmarkItem[];
  onAddBookmark?: (bookmark: Omit<BookmarkItem, 'id' | 'createdAt'>) => void;
  className?: string;
}

type FilterType = 'all' | 'notes' | 'bookmarks';

export const NotesSidebar: React.FC<NotesSidebarProps> = ({
  isOpen,
  onClose,
  notes,
  onAddNote,
  onDeleteNote,
  currentWordIndex,
  sessionDuration,
  bookmarks = [],
  onAddBookmark,
  className = ''
}) => {
  const [newNote, setNewNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const notesContainerRef = useRef<HTMLDivElement>(null);

  // Auto-focus textarea when sidebar opens
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isOpen]);

  // Handle adding new note
  const handleAddNote = () => {
    if (!newNote.trim()) return;

    onAddNote({
      text: newNote.trim(),
      timestamp: sessionDuration,
      wordPosition: currentWordIndex
    });

    setNewNote('');
  };

  // Handle adding bookmark
  const handleAddBookmark = () => {
    if (!onAddBookmark) return;

    onAddBookmark({
      documentId: 'current', // This would be dynamic in a real app
      position: currentWordIndex,
      note: `Bookmark at word ${currentWordIndex + 1}`
    });
  };

  // Handle export notes
  const handleExportNotes = () => {
    const exportText = exportNotesToText(notes);
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-notes-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter(note =>
    note.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter items based on current filter
  const getFilteredItems = () => {
    switch (filter) {
      case 'notes':
        return filteredNotes.map(note => ({ ...note, type: 'note' as const }));
      case 'bookmarks':
        return bookmarks.map(bookmark => ({ ...bookmark, type: 'bookmark' as const }));
      default:
        return [
          ...filteredNotes.map(note => ({ ...note, type: 'note' as const })),
          ...bookmarks.map(bookmark => ({ ...bookmark, type: 'bookmark' as const }))
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  };

  const sidebarVariants = {
    closed: {
      x: '100%',
      opacity: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }
    },
    open: {
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }
    }
  };

  const overlayVariants = {
    closed: { opacity: 0 },
    open: { opacity: 1 }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={overlayVariants}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />

          {/* Sidebar */}
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={sidebarVariants}
            className={`fixed right-0 top-0 h-full w-full max-w-md bg-white/95 backdrop-blur-xl border-l border-white/20 shadow-2xl z-50 flex flex-col ${className}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200/50">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <StickyNote className="text-primary" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Study Notes</h3>
                  <p className="text-sm text-gray-600">
                    {notes.length} note{notes.length !== 1 ? 's' : ''} • {bookmarks.length} bookmark{bookmarks.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100/50 rounded-lg transition-colors text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Controls */}
            <div className="p-4 space-y-3 border-b border-gray-200/50">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors text-sm"
                />
              </div>

              {/* Filter tabs */}
              <div className="flex space-x-1 p-1 bg-gray-100/50 rounded-lg">
                {[
                  { key: 'all', label: 'All', count: notes.length + bookmarks.length },
                  { key: 'notes', label: 'Notes', count: notes.length },
                  { key: 'bookmarks', label: 'Bookmarks', count: bookmarks.length }
                ].map(({ key, label, count }) => (
                  <button
                    key={key}
                    onClick={() => setFilter(key as FilterType)}
                    className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      filter === key
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {label} <span className="text-xs opacity-70">({count})</span>
                  </button>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={handleAddBookmark}
                  className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent transition-colors text-sm font-medium"
                >
                  <BookmarkPlus size={16} />
                  <span>Bookmark</span>
                </button>
                <button
                  onClick={handleExportNotes}
                  disabled={notes.length === 0}
                  className="px-3 py-2 rounded-lg bg-gray-100/50 hover:bg-gray-200/50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 transition-colors"
                  title="Export notes"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>

            {/* Add Note Form */}
            <div className="p-4 border-b border-gray-200/50">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Add New Note</span>
                  <span className="text-xs text-gray-500">
                    Word: {currentWordIndex + 1} • {formatDuration(sessionDuration)}
                  </span>
                </div>
                <textarea
                  ref={textareaRef}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Type your note here..."
                  rows={3}
                  className="w-full p-3 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      handleAddNote();
                    }
                  }}
                />
                <button
                  onClick={handleAddNote}
                  disabled={!newNote.trim()}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors text-sm font-medium"
                >
                  <Plus size={16} />
                  <span>Add Note</span>
                </button>
              </div>
            </div>

            {/* Notes List */}
            <div className="flex-1 overflow-y-auto p-4" ref={notesContainerRef}>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {getFilteredItems().map((item, index) => (
                    <motion.div
                      key={`${item.type}-${item.id}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="group relative"
                    >
                      <div className="relative overflow-hidden rounded-xl bg-white/80 backdrop-blur-sm border border-white/20 p-4 shadow-sm hover:shadow-md transition-all duration-300 group-hover:bg-white/90">
                        {/* Type indicator */}
                        <div className={`absolute top-0 left-0 w-full h-1 ${
                          item.type === 'note' ? 'bg-primary' : 'bg-accent'
                        }`} />
                        
                        <div className="space-y-2">
                          {/* Content */}
                          <div className="text-sm text-gray-900 leading-relaxed">
                            {item.type === 'note' 
                              ? (item as StudyNote).text
                              : (item as BookmarkItem).note || `Bookmark at position ${(item as BookmarkItem).position}`
                            }
                          </div>
                          
                          {/* Metadata */}
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-1">
                                <Clock size={12} />
                                <span>
                                  {item.type === 'note' 
                                    ? formatDuration((item as StudyNote).timestamp)
                                    : new Date((item as BookmarkItem).createdAt).toLocaleTimeString()
                                  }
                                </span>
                              </div>
                              {item.type === 'note' && (item as StudyNote).wordPosition !== undefined && (
                                <span>Word: {(item as StudyNote).wordPosition! + 1}</span>
                              )}
                              {item.type === 'bookmark' && (
                                <span>Position: {(item as BookmarkItem).position + 1}</span>
                              )}
                            </div>
                            
                            {/* Delete button */}
                            {item.type === 'note' && (
                              <button
                                onClick={() => onDeleteNote(item.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100/50 rounded transition-all duration-200 text-red-500"
                                title="Delete note"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Empty state */}
                {getFilteredItems().length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12 space-y-3"
                  >
                    <div className="w-16 h-16 mx-auto rounded-full bg-gray-100/50 flex items-center justify-center">
                      {filter === 'bookmarks' ? (
                        <BookmarkPlus size={24} className="text-gray-400" />
                      ) : (
                        <StickyNote size={24} className="text-gray-400" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-gray-900">
                        {filter === 'bookmarks' 
                          ? 'No bookmarks yet'
                          : filter === 'notes' 
                          ? 'No notes yet' 
                          : 'No notes or bookmarks yet'
                        }
                      </p>
                      <p className="text-sm text-gray-600">
                        {filter === 'bookmarks'
                          ? 'Add bookmarks to save important positions'
                          : 'Start taking notes to enhance your learning'
                        }
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
