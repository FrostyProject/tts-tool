
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Type, Wand2, AlertCircle } from 'lucide-react';

interface TextPasteProps {
  onTextSubmitted: (text: string, title?: string) => void;
  className?: string;
}

export const TextPaste: React.FC<TextPasteProps> = ({ onTextSubmitted, className = '' }) => {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const wordCount = text.trim().split(/\s+/).filter(word => word.length > 0).length;
  const charCount = text.length;
  const readingTime = Math.ceil(wordCount / 200); // Assuming 200 WPM

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      setError('Please paste some text to study');
      return;
    }

    if (wordCount < 10) {
      setError('Text should have at least 10 words for effective studying');
      return;
    }

    setError('');
    onTextSubmitted(text.trim(), title.trim() || `Pasted Text - ${new Date().toLocaleDateString()}`);
  };

  const handleTextChange = (value: string) => {
    setText(value);
    setError(''); // Clear error when user starts typing
  };

  const generateTitle = () => {
    if (!text.trim()) return;
    
    // Extract first meaningful sentence or phrase as title
    const firstLine = text.trim().split('\n')[0];
    const words = firstLine.split(' ').slice(0, 8).join(' ');
    setTitle(words + (firstLine.length > words.length ? '...' : ''));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg ${className}`}
    >
      <div className="flex items-center mb-6">
        <div className="p-2 rounded-lg bg-gradient-to-br from-accent to-accent/80 text-white mr-3">
          <Type size={20} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Paste Your Text</h3>
          <p className="text-sm text-gray-600">Copy and paste any text you want to study</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Title (Optional)
            </label>
            <button
              type="button"
              onClick={generateTitle}
              className="text-xs text-primary hover:text-primary/80 flex items-center transition-colors"
              disabled={!text.trim()}
            >
              <Wand2 size={12} className="mr-1" />
              Auto-generate
            </button>
          </div>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your text a title"
            className="w-full p-3 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Content *
          </label>
          <textarea
            id="content"
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Paste your study text here... This could be articles, lecture notes, textbook content, or any text you want to learn from."
            rows={12}
            className="w-full p-4 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-colors resize-vertical"
          />
        </div>

        {/* Text Stats */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-600 bg-gray-50/50 p-3 rounded-lg">
          <span>Words: <strong className="text-gray-900">{wordCount.toLocaleString()}</strong></span>
          <span>Characters: <strong className="text-gray-900">{charCount.toLocaleString()}</strong></span>
          <span>Reading time: <strong className="text-gray-900">~{readingTime} min</strong></span>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center p-3 rounded-lg bg-red-50/80 text-red-800 border border-red-200/50"
          >
            <AlertCircle size={16} className="mr-2 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </motion.div>
        )}

        <button
          type="submit"
          disabled={!text.trim()}
          className="w-full p-3 bg-gradient-to-br from-accent to-accent/80 text-white rounded-lg font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
        >
          Start Studying This Text
        </button>
      </form>
    </motion.div>
  );
};
