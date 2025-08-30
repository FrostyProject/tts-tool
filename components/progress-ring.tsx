
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, BookOpen, Zap } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

interface ProgressRingProps {
  progress: number; // 0-100
  currentWordIndex: number;
  totalWords: number;
  sessionDuration?: number;
  readingSpeed?: number;
  isPlaying?: boolean;
  size?: number;
  strokeWidth?: number;
  showStats?: boolean;
  isZenMode?: boolean;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  currentWordIndex,
  totalWords,
  sessionDuration = 0,
  readingSpeed = 0,
  isPlaying = false,
  size = 120,
  strokeWidth = 8,
  showStats = true,
  isZenMode = false,
  className = ''
}) => {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const center = size / 2;

  // Animation variants
  const ringVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
    },
    zen: {
      scale: 0.9,
      opacity: 0.8,
      transition: { duration: 0.5 }
    }
  };

  const statsVariants = {
    normal: { opacity: 1, y: 0 },
    zen: { opacity: 0, y: 10 },
    hidden: { opacity: 0, y: -10 }
  };

  return (
    <div className={`relative ${className}`}>
      <motion.div
        initial="hidden"
        animate={isZenMode ? 'zen' : 'visible'}
        variants={ringVariants}
        className="relative"
      >
        {/* Background Circle */}
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="rgb(229 231 235 / 0.5)" // gray-200 with opacity
            strokeWidth={strokeWidth}
            fill="transparent"
            className="drop-shadow-sm"
          />
          
          {/* Progress arc */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            stroke="url(#progressGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="drop-shadow-md"
          />
          
          {/* Gradient definition */}
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4A6CF7" />
              <stop offset="100%" stopColor="#38E1C2" />
            </linearGradient>
          </defs>
          
          {/* Pulse effect when playing */}
          <AnimatePresence>
            {isPlaying && (
              <motion.circle
                cx={center}
                cy={center}
                r={radius}
                stroke="#4A6CF7"
                strokeWidth={strokeWidth / 2}
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                initial={{ opacity: 0, scale: 1 }}
                animate={{ 
                  opacity: [0.3, 0.1, 0.3], 
                  scale: [1, 1.05, 1] 
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
              />
            )}
          </AnimatePresence>
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-1">
            {/* Main progress percentage */}
            <motion.div
              key={Math.round(progress)}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="text-2xl font-bold text-gray-900"
            >
              {Math.round(progress)}%
            </motion.div>
            
            {/* Word counter */}
            <div className="text-xs text-gray-600 leading-tight">
              <div>{currentWordIndex + 1}</div>
              <div className="text-gray-400">of {totalWords}</div>
            </div>
          </div>
        </div>

        {/* Floating indicator dot */}
        <motion.div
          className="absolute w-3 h-3 bg-white rounded-full shadow-lg border-2 border-primary"
          style={{
            left: center + radius * Math.cos((progress / 100) * 2 * Math.PI - Math.PI / 2) - 6,
            top: center + radius * Math.sin((progress / 100) * 2 * Math.PI - Math.PI / 2) - 6,
          }}
          animate={isPlaying ? { 
            scale: [1, 1.2, 1],
            boxShadow: [
              '0 2px 8px rgba(74, 108, 247, 0.3)',
              '0 4px 16px rgba(74, 108, 247, 0.5)',
              '0 2px 8px rgba(74, 108, 247, 0.3)'
            ]
          } : { scale: 1 }}
          transition={{ duration: 1, repeat: isPlaying ? Infinity : 0 }}
        />
      </motion.div>

      {/* Stats Panel */}
      <AnimatePresence>
        {showStats && !isZenMode && (
          <motion.div
            initial="hidden"
            animate="normal"
            exit="hidden"
            variants={statsVariants}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="mt-4 space-y-3"
          >
            {/* Session Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-white/20 shadow-sm">
                <div className="flex items-center space-x-2 mb-1">
                  <Clock size={14} className="text-primary" />
                  <span className="text-xs text-gray-600 font-medium">Session</span>
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {formatDuration(sessionDuration)}
                </div>
              </div>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-white/20 shadow-sm">
                <div className="flex items-center space-x-2 mb-1">
                  <Zap size={14} className="text-accent" />
                  <span className="text-xs text-gray-600 font-medium">Speed</span>
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {readingSpeed} WPM
                </div>
              </div>
            </div>

            {/* Progress Details */}
            <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-white/20 shadow-sm">
              <div className="flex items-center space-x-2 mb-2">
                <BookOpen size={14} className="text-gray-600" />
                <span className="text-xs text-gray-600 font-medium">Progress Details</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Words read:</span>
                  <span className="font-medium text-gray-900">{currentWordIndex + 1}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Remaining:</span>
                  <span className="font-medium text-gray-900">{totalWords - currentWordIndex - 1}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Est. time left:</span>
                  <span className="font-medium text-gray-900">
                    {readingSpeed > 0 
                      ? formatDuration(Math.ceil((totalWords - currentWordIndex - 1) / readingSpeed * 60))
                      : '—'
                    }
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
