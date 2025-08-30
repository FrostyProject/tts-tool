
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Type, BookOpen, Settings, User, Library, Plus } from 'lucide-react';
import { FileUpload } from './file-upload';
import { TextPaste } from './text-paste';
import { DocumentLibrary } from './document-library';
import { UserSetup } from './user-setup';
import type { User as UserType, UserDocument, FileUploadResult } from '@/lib/types';
import { createUserDocument } from '@/lib/utils';

interface MinimalDashboardProps {
  user: UserType | null;
  documents: UserDocument[];
  onUserSetup: (user: UserType) => void;
  onDocumentSelect: (document: UserDocument) => void;
  onDocumentAdd: (document: UserDocument) => void;
  onDocumentDelete: (documentId: string) => void;
  className?: string;
}

type DashboardMode = 'welcome' | 'upload' | 'paste' | 'library';

export const MinimalDashboard: React.FC<MinimalDashboardProps> = ({
  user,
  documents,
  onUserSetup,
  onDocumentSelect,
  onDocumentAdd,
  onDocumentDelete,
  className = ''
}) => {
  const [mode, setMode] = useState<DashboardMode>('welcome');

  // If no user, show user setup
  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${className}`}>
        <UserSetup onUserCreated={onUserSetup} />
      </div>
    );
  }

  const handleFileProcessed = (result: FileUploadResult & { title: string }) => {
    if (result.success && result.content && result.title) {
      const document = createUserDocument(
        user.id,
        result.title,
        result.content,
        'pdf', // This should be determined from the actual file type
        result.title
      );
      onDocumentAdd(document);
      setMode('library');
    }
  };

  const handleTextSubmitted = (text: string, title?: string) => {
    const document = createUserDocument(
      user.id,
      title || `Pasted Text - ${new Date().toLocaleDateString()}`,
      text,
      'paste'
    );
    onDocumentAdd(document);
    setMode('library');
  };

  const handleDocumentSelect = (document: UserDocument) => {
    // Update last accessed time
    document.lastAccessedAt = new Date();
    onDocumentSelect(document);
  };

  return (
    <div className={`min-h-screen p-4 ${className}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg mb-4">
            <BookOpen size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Ready to continue your learning journey? Upload new materials or access your study library.
          </p>
        </motion.header>

        {/* Mode Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap justify-center gap-3 mb-8"
        >
          {[
            { key: 'upload', label: 'Upload Files', icon: Upload, color: 'from-blue-500 to-blue-600' },
            { key: 'paste', label: 'Paste Text', icon: Type, color: 'from-green-500 to-green-600' },
            { key: 'library', label: 'My Library', icon: Library, color: 'from-purple-500 to-purple-600', badge: documents.length },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setMode(item.key as DashboardMode)}
              className={`relative flex items-center px-6 py-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl ${
                mode === item.key
                  ? `bg-gradient-to-br ${item.color} text-white shadow-xl scale-[1.02]`
                  : 'bg-white/80 backdrop-blur-md border border-white/20 text-gray-700 hover:bg-white/90'
              }`}
            >
              <item.icon size={20} className="mr-2" />
              <span className="font-medium">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </button>
          ))}
        </motion.div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {mode === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-16"
            >
              <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-2xl p-12 shadow-lg max-w-2xl mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <button
                    onClick={() => setMode('upload')}
                    className="group p-8 rounded-xl bg-gradient-to-br from-blue-50/50 to-blue-100/50 border border-blue-200/30 hover:border-blue-300/50 transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <div className="p-4 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white mx-auto mb-4 w-16 h-16 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Documents</h3>
                    <p className="text-sm text-gray-600">
                      Upload PDF, Word, PowerPoint, or text files to get started
                    </p>
                  </button>

                  <button
                    onClick={() => setMode('paste')}
                    className="group p-8 rounded-xl bg-gradient-to-br from-green-50/50 to-green-100/50 border border-green-200/30 hover:border-green-300/50 transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <div className="p-4 rounded-full bg-gradient-to-br from-green-500 to-green-600 text-white mx-auto mb-4 w-16 h-16 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Type size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Paste Text</h3>
                    <p className="text-sm text-gray-600">
                      Copy and paste any text content you want to study
                    </p>
                  </button>
                </div>

                {documents.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-gray-200/50">
                    <button
                      onClick={() => setMode('library')}
                      className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                    >
                      <Library size={20} className="mr-2" />
                      View My Library ({documents.length} document{documents.length !== 1 ? 's' : ''})
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {mode === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-lg">
                <div className="text-center mb-6">
                  <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg mb-4">
                    <Upload size={24} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Study Material</h2>
                  <p className="text-gray-600">
                    Drag and drop your files or click to browse
                  </p>
                </div>
                <FileUpload onFileProcessed={handleFileProcessed} />
              </div>
            </motion.div>
          )}

          {mode === 'paste' && (
            <motion.div
              key="paste"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <TextPaste onTextSubmitted={handleTextSubmitted} />
            </motion.div>
          )}

          {mode === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">My Study Library</h2>
                  <p className="text-gray-600">
                    {documents.length} document{documents.length !== 1 ? 's' : ''} ready for study
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setMode('upload')}
                    className="flex items-center px-4 py-2 rounded-lg bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Document
                  </button>
                </div>
              </div>
              <DocumentLibrary
                documents={documents}
                onSelectDocument={handleDocumentSelect}
                onDeleteDocument={onDocumentDelete}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12 py-6 text-sm text-gray-500"
        >
          <p>TTS Study Tool - Enhance your learning with AI-powered text-to-speech</p>
        </motion.footer>
      </div>
    </div>
  );
};
