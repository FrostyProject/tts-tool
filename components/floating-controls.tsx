
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Square, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Settings,
  Rewind,
  FastForward
} from 'lucide-react';
import type { PlaybackState } from '@/lib/types';
import { PLAYBACK_SPEEDS } from '@/lib/constants';

interface FloatingControlsProps {
  playbackState: PlaybackState;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onRewind: () => void;
  onFastForward: () => void;
  onSpeedChange: (speed: number) => void;
  onVolumeChange: (volume: number) => void;
  isLoading?: boolean;
  error?: string | null;
  disabled?: boolean;
  isZenMode?: boolean;
  className?: string;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  playbackState,
  onPlay,
  onPause,
  onStop,
  onRewind,
  onFastForward,
  onSpeedChange,
  onVolumeChange,
  isLoading = false,
  error = null,
  disabled = false,
  isZenMode = false,
  className = ''
}) => {
  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = React.useState(false);

  const { isPlaying, isPaused, speed, volume } = playbackState;

  // Main play/pause button handler
  const handlePlayPause = () => {
    if (isLoading || disabled) return;
    
    if (isPlaying && !isPaused) {
      onPause();
    } else {
      onPlay();
    }
  };

  const controlVariants = {
    normal: {
      scale: 1,
      y: 0,
      opacity: 1,
    },
    zen: {
      scale: 0.9,
      y: 10,
      opacity: 0.8,
    },
    hidden: {
      scale: 0.8,
      y: 20,
      opacity: 0,
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="floating-controls"
        initial="hidden"
        animate={isZenMode ? 'zen' : 'normal'}
        exit="hidden"
        variants={controlVariants}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 ${className}`}
      >
        {/* Main Controls Container */}
        <div className="relative">
          {/* Glass background */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl" />
          
          {/* Floating decoration */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-primary/20 rounded-full blur-md" />
          
          <div className="relative z-10 px-6 py-4">
            <div className="flex items-center space-x-4">
              
              {/* Rewind Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRewind}
                disabled={disabled || isLoading}
                className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-700 hover:text-gray-900"
                title="Rewind 10 seconds"
              >
                <Rewind size={18} />
              </motion.button>

              {/* Previous Word */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRewind}
                disabled={disabled || isLoading}
                className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-700 hover:text-gray-900"
                title="Previous word"
              >
                <SkipBack size={18} />
              </motion.button>

              {/* Main Play/Pause Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePlayPause}
                disabled={disabled}
                className="relative p-4 rounded-2xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 text-white shadow-lg hover:shadow-xl"
                title={isLoading ? 'Loading...' : isPlaying && !isPaused ? 'Pause' : 'Play'}
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, rotate: 0 }}
                      animate={{ opacity: 1, rotate: 360 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : isPlaying && !isPaused ? (
                    <motion.div
                      key="pause"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Pause size={24} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="play"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Play size={24} className="ml-1" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Next Word */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onFastForward}
                disabled={disabled || isLoading}
                className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-700 hover:text-gray-900"
                title="Next word"
              >
                <SkipForward size={18} />
              </motion.button>

              {/* Fast Forward */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onFastForward}
                disabled={disabled || isLoading}
                className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-700 hover:text-gray-900"
                title="Fast forward 10 seconds"
              >
                <FastForward size={18} />
              </motion.button>

              {/* Stop Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onStop}
                disabled={disabled || isLoading}
                className="p-2.5 rounded-xl bg-red-100/80 hover:bg-red-200/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-red-700 hover:text-red-900"
                title="Stop"
              >
                <Square size={18} />
              </motion.button>

              {/* Volume Control */}
              <div 
                className="relative"
                onMouseEnter={() => setShowVolumeSlider(true)}
                onMouseLeave={() => setShowVolumeSlider(false)}
              >
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-all duration-200 text-gray-700 hover:text-gray-900"
                  title={`Volume: ${Math.round(volume * 100)}%`}
                >
                  <Volume2 size={18} />
                </motion.button>

                <AnimatePresence>
                  {showVolumeSlider && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.9 }}
                      className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 p-3 bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-white/20"
                    >
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={volume}
                        onChange={(e) => onVolumeChange(Number(e.target.value))}
                        className="w-20 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Settings/Advanced Controls */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-all duration-200 text-gray-700 hover:text-gray-900"
                title="Advanced settings"
              >
                <Settings size={18} />
              </motion.button>
            </div>

            {/* Advanced Controls Panel */}
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 pt-4 border-t border-gray-200/50 space-y-3"
                >
                  {/* Speed Control */}
                  <div className="flex items-center justify-between space-x-4">
                    <span className="text-sm font-medium text-gray-700">Speed:</span>
                    <div className="flex items-center space-x-2">
                      {PLAYBACK_SPEEDS.map((speedOption) => (
                        <button
                          key={speedOption}
                          onClick={() => onSpeedChange(speedOption)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                            speed === speedOption
                              ? 'bg-primary text-white shadow-md'
                              : 'bg-gray-100/80 text-gray-700 hover:bg-gray-200/80'
                          }`}
                        >
                          {speedOption}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Current Status */}
                  <div className="text-center">
                    <p className="text-xs text-gray-600">
                      Speed: {speed}x • Volume: {Math.round(volume * 100)}%
                      {error && (
                        <span className="text-red-500 ml-2">• {error}</span>
                      )}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Floating background elements */}
        <div className="absolute -z-10 -top-8 -left-8 w-16 h-16 bg-accent/10 rounded-full blur-xl" />
        <div className="absolute -z-10 -bottom-8 -right-8 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
      </motion.div>
    </AnimatePresence>
  );
};

/* Custom slider styles */
const sliderStyles = `
  .slider::-webkit-slider-thumb {
    appearance: none;
    height: 16px;
    width: 16px;
    border-radius: 50%;
    background: #4A6CF7;
    cursor: pointer;
    box-shadow: 0 2px 6px rgba(74, 108, 247, 0.3);
  }

  .slider::-moz-range-thumb {
    height: 16px;
    width: 16px;
    border-radius: 50%;
    background: #4A6CF7;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 6px rgba(74, 108, 247, 0.3);
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = sliderStyles;
  document.head.appendChild(styleSheet);
}
