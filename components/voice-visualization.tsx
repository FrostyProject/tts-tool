
'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Waves, Volume2 } from 'lucide-react';

interface VoiceVisualizationProps {
  audioData: number[];
  isPlaying: boolean;
  isZenMode?: boolean;
  className?: string;
}

export const VoiceVisualization: React.FC<VoiceVisualizationProps> = ({
  audioData,
  isPlaying,
  isZenMode = false,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Generate mock audio data when no real data is available
  const getMockAudioData = (): number[] => {
    const bars = 32;
    return Array.from({ length: bars }, (_, i) => {
      if (!isPlaying) return 0;
      
      const baseHeight = Math.sin(Date.now() * 0.005 + i * 0.3) * 0.5 + 0.5;
      const variation = Math.sin(Date.now() * 0.01 + i * 0.2) * 0.3;
      const pulse = Math.sin(Date.now() * 0.008) * 0.2 + 0.8;
      
      return Math.max(0, (baseHeight + variation) * pulse);
    });
  };

  // Render visualization bars
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const data = audioData.length > 0 ? audioData : getMockAudioData();
      
      canvas.width = canvas.offsetWidth * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);

      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, width, height);

      const barCount = Math.min(data.length, 32);
      const barWidth = (width - (barCount - 1) * 2) / barCount;
      const maxBarHeight = height * 0.8;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, '#4A6CF7');
      gradient.addColorStop(0.5, '#38E1C2');
      gradient.addColorStop(1, '#4A6CF7');

      // Draw bars
      for (let i = 0; i < barCount; i++) {
        const barHeight = Math.max(2, data[i] * maxBarHeight);
        const x = i * (barWidth + 2);
        const y = height - barHeight;

        // Main bar
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Glow effect
        if (isPlaying && data[i] > 0.1) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#4A6CF7';
          ctx.fillRect(x, y, barWidth, barHeight);
          ctx.shadowBlur = 0;
        }
      }

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioData, isPlaying]);

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 10 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] }
    },
    zen: {
      opacity: 0.6,
      scale: 0.95,
      transition: { duration: 0.5 }
    }
  };

  const waveVariants = {
    inactive: { 
      scale: 1,
      opacity: 0.5
    },
    active: { 
      scale: [1, 1.02, 1],
      opacity: [0.5, 1, 0.5],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial="hidden"
        animate={isZenMode ? 'zen' : 'visible'}
        variants={containerVariants}
        className={`relative ${className}`}
      >
        {/* Glass container */}
        <div className="relative overflow-hidden rounded-xl bg-white/80 backdrop-blur-md border border-white/20 shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200/30">
            <div className="flex items-center space-x-3">
              <motion.div 
                variants={waveVariants}
                animate={isPlaying ? 'active' : 'inactive'}
                className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20"
              >
                <Waves className="text-primary" size={18} />
              </motion.div>
              <div>
                <h4 className="font-medium text-gray-900 text-sm">Voice Activity</h4>
                <p className="text-xs text-gray-600">
                  {isPlaying ? 'Audio playing' : 'No audio'}
                </p>
              </div>
            </div>
            
            {/* Status indicator */}
            <div className="flex items-center space-x-2">
              <motion.div
                animate={isPlaying ? {
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                } : { scale: 1, opacity: 0.3 }}
                transition={{
                  duration: 1.5,
                  repeat: isPlaying ? Infinity : 0,
                  ease: "easeInOut"
                }}
                className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500' : 'bg-gray-400'}`}
              />
              <Volume2 
                size={16} 
                className={`${isPlaying ? 'text-primary' : 'text-gray-400'} transition-colors`} 
              />
            </div>
          </div>

          {/* Visualization canvas */}
          <div className="relative p-4">
            <canvas
              ref={canvasRef}
              className="w-full h-16 rounded-lg"
              style={{ background: 'transparent' }}
            />
            
            {/* Overlay effects */}
            <div className="absolute inset-4 pointer-events-none">
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent rounded-lg" />
              
              {/* Pulse effect */}
              <AnimatePresence>
                {isPlaying && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: [0.2, 0.4, 0.2],
                      scale: [0.98, 1.02, 0.98]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg blur-sm"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* No audio state */}
            {!isPlaying && (
              <div className="absolute inset-4 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <motion.div
                    animate={{ opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex justify-center space-x-1"
                  >
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-gray-300 rounded-full"
                        style={{ 
                          height: Math.random() * 8 + 4,
                          animationDelay: `${i * 0.1}s`
                        }}
                      />
                    ))}
                  </motion.div>
                  <p className="text-xs text-gray-500">Start playback to see audio visualization</p>
                </div>
              </div>
            )}
          </div>

          {/* Floating decoration */}
          <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full blur-xl" />
          <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-gradient-to-br from-accent/10 to-primary/10 rounded-full blur-lg" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
