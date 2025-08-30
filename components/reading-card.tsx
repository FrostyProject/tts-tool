
'use client';

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Upload, Type, Eye, EyeOff } from 'lucide-react';

interface ReadingCardProps {
  content: string;
  highlightedContent: string;
  currentWordIndex: number;
  totalWords: number;
  isZenMode?: boolean;
  onContentChange?: (content: string) => void;
  className?: string;
}

export const ReadingCard: React.FC<ReadingCardProps> = ({
  content,
  highlightedContent,
  currentWordIndex,
  totalWords,
  isZenMode = false,
  onContentChange,
  className = ''
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editContent, setEditContent] = React.useState(content);
  const [fontSize, setFontSize] = React.useState(16);
  const [showPreview, setShowPreview] = React.useState(false);

  // Auto-scroll to current word
  useEffect(() => {
    if (!contentRef.current) return;

    const highlightedElement = contentRef.current.querySelector(
      `[data-word-index="${currentWordIndex}"]`
    );

    if (highlightedElement) {
      highlightedElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest'
      });
    }
  }, [currentWordIndex]);

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setEditContent(text);
        onContentChange?.(text);
      }
    };
    reader.readAsText(file);
  };

  // Handle content save
  const handleSave = () => {
    onContentChange?.(editContent);
    setIsEditing(false);
  };

  // Handle font size change
  const adjustFontSize = (delta: number) => {
    setFontSize(prev => Math.max(12, Math.min(24, prev + delta)));
  };

  const cardVariants = {
    normal: {
      scale: 1,
      borderRadius: '1rem',
      transition: { duration: 0.3 }
    },
    zen: {
      scale: 1.02,
      borderRadius: '1.5rem',
      transition: { duration: 0.5 }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      animate={isZenMode ? 'zen' : 'normal'}
      className={`relative group ${className}`}
    >
      {/* Background with glassmorphism effect */}
      <div className="absolute inset-0 bg-white/90 backdrop-blur-xl rounded-xl border border-white/20 shadow-2xl" />
      
      {/* Floating decoration elements */}
      <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary/20 rounded-full blur-sm" />
      <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-accent/20 rounded-full blur-md" />

      {/* Header */}
      <AnimatePresence>
        {!isZenMode && (
          <motion.div
            initial={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 flex items-center justify-between p-4 border-b border-gray-200/50"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="text-primary" size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Study Text</h3>
                <p className="text-sm text-gray-600">
                  {totalWords} words • Position: {currentWordIndex + 1}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Font size controls */}
              <div className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-gray-100/50">
                <button
                  onClick={() => adjustFontSize(-1)}
                  className="p-1 hover:bg-gray-200/50 rounded text-gray-600 transition-colors"
                  title="Decrease font size"
                >
                  <Type size={14} />
                </button>
                <span className="text-xs text-gray-600 min-w-[2rem] text-center">
                  {fontSize}px
                </span>
                <button
                  onClick={() => adjustFontSize(1)}
                  className="p-1 hover:bg-gray-200/50 rounded text-gray-600 transition-colors"
                  title="Increase font size"
                >
                  <Type size={16} />
                </button>
              </div>

              {/* Preview toggle */}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="p-2 hover:bg-gray-100/50 rounded-lg transition-colors text-gray-600"
                title={showPreview ? 'Hide preview' : 'Show preview'}
              >
                {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>

              {/* File upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 hover:bg-gray-100/50 rounded-lg transition-colors text-gray-600"
                title="Upload text file"
              >
                <Upload size={16} />
              </button>

              {/* Edit button */}
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-medium transition-colors text-sm"
              >
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Area */}
      <div className="relative z-10 p-6">
        {isEditing ? (
          /* Edit Mode */
          <div className="space-y-4">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full h-96 p-4 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors"
              placeholder="Paste your text here to start studying..."
              style={{ fontSize: `${fontSize}px` }}
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-lg border border-gray-300/50 text-gray-600 hover:bg-gray-100/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          /* Reading Mode */
          <div className="space-y-4">
            {/* Progress bar */}
            <div className="w-full bg-gray-200/50 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(currentWordIndex / Math.max(totalWords - 1, 1)) * 100}%` }}
                transition={{ duration: 0.3 }}
                className="h-2 rounded-full bg-gradient-to-r from-primary to-accent"
              />
            </div>

            {/* Text content */}
            <motion.div
              ref={contentRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="prose prose-lg max-w-none leading-relaxed text-gray-800"
              style={{ fontSize: `${fontSize}px` }}
            >
              {highlightedContent ? (
                <div
                  dangerouslySetInnerHTML={{ __html: highlightedContent }}
                  className="whitespace-pre-wrap"
                />
              ) : (
                <div className="text-gray-500 text-center py-16 space-y-4">
                  <FileText size={48} className="mx-auto opacity-50" />
                  <p>No content loaded</p>
                  <p className="text-sm">Upload a file or click Edit to add your text</p>
                </div>
              )}
            </motion.div>

            {/* Preview mode overlay */}
            <AnimatePresence>
              {showPreview && content && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 bg-white/95 backdrop-blur-xl rounded-xl p-6 z-20"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium text-gray-900">Text Preview</h4>
                    <button
                      onClick={() => setShowPreview(false)}
                      className="p-1 hover:bg-gray-100/50 rounded text-gray-500"
                    >
                      <EyeOff size={16} />
                    </button>
                  </div>
                  <div className="text-sm text-gray-600 leading-relaxed max-h-96 overflow-auto">
                    {content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.doc,.docx"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Floating indicator for current word */}
      <AnimatePresence>
        {!isZenMode && currentWordIndex >= 0 && totalWords > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-4 right-4 px-3 py-1.5 bg-primary/90 text-white text-sm rounded-full font-medium shadow-lg backdrop-blur-sm"
          >
            {currentWordIndex + 1} / {totalWords}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
