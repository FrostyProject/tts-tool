
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Focus } from 'lucide-react';

interface ZenToggleProps {
  isZenMode: boolean;
  onToggle: () => void;
  className?: string;
}

export const ZenToggle: React.FC<ZenToggleProps> = ({
  isZenMode,
  onToggle,
  className = ''
}) => {
  const toggleVariants = {
    off: {
      backgroundColor: 'rgba(107, 114, 128, 0.2)',
      border: '1px solid rgba(107, 114, 128, 0.3)',
    },
    on: {
      backgroundColor: 'rgba(74, 108, 247, 0.2)',
      border: '1px solid rgba(74, 108, 247, 0.4)',
    }
  };

  const switchVariants = {
    off: {
      x: 2,
      backgroundColor: 'rgba(107, 114, 128, 0.6)',
    },
    on: {
      x: 22,
      backgroundColor: '#4A6CF7',
    }
  };

  const iconVariants = {
    inactive: { scale: 1, opacity: 0.6 },
    active: { scale: 1.1, opacity: 1 }
  };

  return (
    <motion.button
      onClick={onToggle}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`group relative flex items-center space-x-3 p-3 rounded-xl bg-white/80 backdrop-blur-md border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 ${className}`}
      title={isZenMode ? 'Exit Zen Mode' : 'Enter Zen Mode'}
    >
      {/* Floating decoration */}
      <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary/20 rounded-full blur-sm group-hover:bg-primary/30 transition-colors" />
      
      <div className="relative z-10 flex items-center space-x-3">
        {/* Icon */}
        <motion.div
          variants={iconVariants}
          animate={isZenMode ? 'active' : 'inactive'}
          className="flex items-center justify-center"
        >
          <div className="relative">
            {isZenMode ? (
              <EyeOff className="text-primary" size={20} />
            ) : (
              <Focus className="text-gray-600 group-hover:text-primary transition-colors" size={20} />
            )}
          </div>
        </motion.div>

        {/* Label */}
        <div className="text-left">
          <div className="font-medium text-sm text-gray-900">
            {isZenMode ? 'Zen Mode' : 'Focus Mode'}
          </div>
          <div className="text-xs text-gray-600">
            {isZenMode ? 'Minimal distractions' : 'Distraction-free reading'}
          </div>
        </div>

        {/* Toggle Switch */}
        <motion.div
          variants={toggleVariants}
          animate={isZenMode ? 'on' : 'off'}
          className="relative w-12 h-6 rounded-full cursor-pointer"
          style={{ padding: '2px' }}
        >
          <motion.div
            variants={switchVariants}
            animate={isZenMode ? 'on' : 'off'}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="w-5 h-5 rounded-full shadow-sm"
          />
        </motion.div>
      </div>

      {/* Zen mode glow effect */}
      {isZenMode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: [0.2, 0.4, 0.2],
            scale: [1, 1.05, 1]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: 'easeInOut' 
          }}
          className="absolute inset-0 bg-primary/10 rounded-xl blur-sm -z-10"
        />
      )}
    </motion.button>
  );
};
