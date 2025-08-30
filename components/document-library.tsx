
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Calendar, Clock, BookOpen, Trash2, Search, Filter } from 'lucide-react';
import type { UserDocument } from '@/lib/types';
import { formatDuration, estimateReadingTime } from '@/lib/utils';

interface DocumentLibraryProps {
  documents: UserDocument[];
  onSelectDocument: (document: UserDocument) => void;
  onDeleteDocument: (documentId: string) => void;
  className?: string;
}

export const DocumentLibrary: React.FC<DocumentLibraryProps> = ({
  documents,
  onSelectDocument,
  onDeleteDocument,
  className = ''
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pdf' | 'word' | 'powerpoint' | 'text' | 'paste'>('all');

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
      (filterType === 'pdf' && doc.fileType === 'pdf') ||
      (filterType === 'word' && ['doc', 'docx'].includes(doc.fileType)) ||
      (filterType === 'powerpoint' && ['ppt', 'pptx'].includes(doc.fileType)) ||
      (filterType === 'text' && doc.fileType === 'txt') ||
      (filterType === 'paste' && doc.fileType === 'paste');

    return matchesSearch && matchesFilter;
  });

  const getFileTypeIcon = (fileType: UserDocument['fileType']) => {
    return <FileText size={20} />;
  };

  const getFileTypeName = (fileType: UserDocument['fileType']) => {
    switch (fileType) {
      case 'pdf': return 'PDF';
      case 'doc':
      case 'docx': return 'Word';
      case 'ppt':
      case 'pptx': return 'PowerPoint';
      case 'txt': return 'Text';
      case 'paste': return 'Pasted Text';
      default: return 'Document';
    }
  };

  const getFileTypeColor = (fileType: UserDocument['fileType']) => {
    switch (fileType) {
      case 'pdf': return 'from-red-500 to-red-600';
      case 'doc':
      case 'docx': return 'from-blue-500 to-blue-600';
      case 'ppt':
      case 'pptx': return 'from-orange-500 to-orange-600';
      case 'txt': return 'from-gray-500 to-gray-600';
      case 'paste': return 'from-green-500 to-green-600';
      default: return 'from-primary to-primary/80';
    }
  };

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`text-center py-12 ${className}`}
      >
        <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-8 shadow-lg">
          <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
          <p className="text-gray-600">Upload files or paste text to start building your study library</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Search and Filters */}
      <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-4 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search your documents..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as typeof filterType)}
              className="pl-10 pr-8 py-2 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF</option>
              <option value="word">Word</option>
              <option value="powerpoint">PowerPoint</option>
              <option value="text">Text Files</option>
              <option value="paste">Pasted Text</option>
            </select>
          </div>
        </div>

        <div className="mt-3 text-sm text-gray-600">
          {filteredDocuments.length} of {documents.length} documents
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredDocuments.map((doc, index) => (
            <motion.div
              key={doc.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -2 }}
              className="bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer"
              onClick={() => onSelectDocument(doc)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${getFileTypeColor(doc.fileType)} text-white shadow-sm`}>
                  {getFileTypeIcon(doc.fileType)}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDocument(doc.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all duration-200"
                  title="Delete document"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="font-medium text-gray-900 line-clamp-2 group-hover:text-primary transition-colors">
                  {doc.title}
                </h3>
                
                <div className="text-xs text-gray-500 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>{getFileTypeName(doc.fileType)}</span>
                    <span>{doc.wordCount.toLocaleString()} words</span>
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-400">
                    <Calendar size={12} className="mr-1" />
                    <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                    <Clock size={12} className="ml-3 mr-1" />
                    <span>~{estimateReadingTime(doc.wordCount)} min read</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100/50">
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {doc.content.substring(0, 100)}...
                  </p>
                </div>
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl pointer-events-none" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredDocuments.length === 0 && searchTerm && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
            <Search size={32} className="mx-auto text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms or filter settings
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
};
