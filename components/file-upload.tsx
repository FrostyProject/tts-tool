
'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, File, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { validateFileType, extractTextFromFile, formatFileSize } from '@/lib/utils';
import { MAX_FILE_SIZE } from '@/lib/constants';
import type { FileUploadResult } from '@/lib/types';

interface FileUploadProps {
  onFileProcessed: (result: FileUploadResult & { title: string }) => void;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed, className = '' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setUploadStatus({ type: null, message: '' });

    try {
      // Validate file type
      if (!validateFileType(file)) {
        throw new Error('Unsupported file type. Please upload PDF, Word, PowerPoint, or text files.');
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        throw new Error(`File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`);
      }

      // Extract content
      const { content, title } = await extractTextFromFile(file);
      
      if (!content.trim()) {
        throw new Error('No text content found in the file.');
      }

      setUploadStatus({
        type: 'success',
        message: `Successfully processed "${file.name}"`
      });

      onFileProcessed({
        success: true,
        content,
        title,
        fileType: file.type
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process file';
      setUploadStatus({
        type: 'error',
        message: errorMessage
      });

      onFileProcessed({
        success: false,
        error: errorMessage,
        title: file.name || 'Unknown File'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          isDragging
            ? 'border-primary/50 bg-primary/5'
            : 'border-gray-300/50 bg-white/50 hover:border-primary/30 hover:bg-primary/5'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          type="file"
          onChange={handleFileSelect}
          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isProcessing}
        />

        <div className="space-y-4">
          <div className={`inline-flex p-4 rounded-full transition-colors ${
            isDragging ? 'bg-primary/20 text-primary' : 'bg-gray-100/80 text-gray-600'
          }`}>
            {isProcessing ? (
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
            ) : (
              <Upload size={32} />
            )}
          </div>

          <div>
            <p className="text-lg font-medium text-gray-900 mb-2">
              {isProcessing ? 'Processing file...' : 'Upload your study material'}
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop your file here, or click to browse
            </p>
            <p className="text-xs text-gray-500">
              Supports: PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx), Text (.txt)
            </p>
            <p className="text-xs text-gray-500">
              Maximum file size: {formatFileSize(MAX_FILE_SIZE)}
            </p>
          </div>
        </div>

        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-primary/10 rounded-xl flex items-center justify-center"
          >
            <div className="text-primary font-medium">Drop your file here</div>
          </motion.div>
        )}
      </motion.div>

      {/* Status Messages */}
      {uploadStatus.type && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center p-3 rounded-lg ${
            uploadStatus.type === 'success'
              ? 'bg-green-50/80 text-green-800 border border-green-200/50'
              : 'bg-red-50/80 text-red-800 border border-red-200/50'
          }`}
        >
          <div className="flex-shrink-0 mr-3">
            {uploadStatus.type === 'success' ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
          </div>
          <p className="flex-1 text-sm">{uploadStatus.message}</p>
          <button
            onClick={() => setUploadStatus({ type: null, message: '' })}
            className="flex-shrink-0 ml-2 text-current/60 hover:text-current transition-colors"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}

      {/* Supported Formats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {[
          { icon: File, label: 'PDF', ext: '.pdf' },
          { icon: File, label: 'Word', ext: '.doc, .docx' },
          { icon: File, label: 'PowerPoint', ext: '.ppt, .pptx' },
        ].map((format) => (
          <div
            key={format.label}
            className="flex items-center p-2 rounded-lg bg-gray-50/50 border border-gray-200/30"
          >
            <format.icon size={16} className="text-gray-500 mr-2" />
            <div>
              <p className="text-xs font-medium text-gray-700">{format.label}</p>
              <p className="text-xs text-gray-500">{format.ext}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
