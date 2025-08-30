
'use client';

import React from 'react';
import { Clock, BookOpen, Zap, Target, TrendingUp, Calendar, Trophy, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import type { StudyStats as StudyStatsType } from '@/lib/types';
import { formatDuration } from '@/lib/utils';

interface StudyStatsProps {
  stats: StudyStatsType;
  isZenMode?: boolean;
  className?: string;
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
  color: string;
  index: number;
}

const StatCard: React.FC<StatCardProps> = ({ 
  icon: Icon, 
  label, 
  value, 
  unit = '', 
  color, 
  index 
}) => {
  const [displayValue, setDisplayValue] = React.useState(0);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), index * 100);
    return () => clearTimeout(timer);
  }, [index]);

  React.useEffect(() => {
    if (!isVisible) return;
    
    const numericValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
    
    if (numericValue === 0) {
      setDisplayValue(0);
      return;
    }

    const duration = 1000; // Animation duration
    const steps = 30;
    const increment = numericValue / steps;
    const stepDuration = duration / steps;
    
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= numericValue) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [value, isVisible]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ 
        opacity: isVisible ? 1 : 0, 
        y: isVisible ? 0 : 20,
        scale: isVisible ? 1 : 0.95 
      }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ 
        scale: 1.02,
        y: -2,
        transition: { duration: 0.2 }
      }}
      className="group relative"
    >
      <div className="relative overflow-hidden rounded-xl bg-white/80 backdrop-blur-md border border-white/20 p-6 shadow-lg hover:shadow-xl transition-all duration-300">
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
        
        {/* Floating decoration */}
        <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-xl" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-lg bg-gradient-to-br ${color} text-white shadow-lg`}>
              <Icon size={20} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 leading-none">
                {typeof value === 'string' && value.includes(':') 
                  ? value 
                  : displayValue.toLocaleString()}
                {unit && <span className="text-base text-gray-600 ml-1">{unit}</span>}
              </div>
            </div>
          </div>
          
          <div className="space-y-1">
            <h3 className="font-medium text-gray-700 text-sm leading-tight">{label}</h3>
            <div className="w-full bg-gray-200/50 rounded-full h-1.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1, delay: index * 0.1 }}
                className={`h-1.5 rounded-full bg-gradient-to-r ${color}`}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const StudyStatsComponent: React.FC<StudyStatsProps> = ({ 
  stats, 
  isZenMode = false, 
  className = '' 
}) => {
  if (isZenMode) return null;

  const statCards = [
    {
      icon: Clock,
      label: 'Total Study Time',
      value: formatDuration(stats.totalSessionTime),
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: BookOpen,
      label: 'Words Read',
      value: stats.totalWordsRead,
      color: 'from-green-500 to-green-600',
    },
    {
      icon: Zap,
      label: 'Reading Speed',
      value: stats.averageReadingSpeed,
      unit: 'WPM',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Target,
      label: 'Sessions Completed',
      value: stats.sessionsCompleted,
      color: 'from-orange-500 to-orange-600',
    },
    {
      icon: Trophy,
      label: 'Current Streak',
      value: stats.currentStreak,
      unit: stats.currentStreak === 1 ? 'day' : 'days',
      color: 'from-yellow-500 to-yellow-600',
    },
    {
      icon: Award,
      label: 'Best Streak',
      value: stats.longestStreak,
      unit: stats.longestStreak === 1 ? 'day' : 'days',
      color: 'from-red-500 to-red-600',
    },
    {
      icon: TrendingUp,
      label: 'Comprehension',
      value: Math.round(stats.comprehensionAverage),
      unit: '%',
      color: 'from-teal-500 to-teal-600',
    },
    {
      icon: Calendar,
      label: 'Last Study',
      value: stats.lastStudyDate 
        ? new Date(stats.lastStudyDate).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          })
        : 'Never',
      color: 'from-indigo-500 to-indigo-600',
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-2"
      >
        <h2 className="text-2xl font-bold text-gray-900">Study Statistics</h2>
        <p className="text-gray-600 max-w-md mx-auto">
          Track your progress and build consistent reading habits
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <StatCard
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            unit={stat.unit}
            color={stat.color}
            index={index}
          />
        ))}
      </div>

      {/* Achievement Banner */}
      {stats.currentStreak >= 7 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative p-4 rounded-xl bg-gradient-to-r from-yellow-400/20 to-orange-400/20 border border-yellow-300/30 backdrop-blur-md"
        >
          <div className="flex items-center justify-center space-x-3">
            <Trophy className="text-yellow-600" size={24} />
            <div className="text-center">
              <p className="font-semibold text-yellow-800">🎉 Amazing streak!</p>
              <p className="text-sm text-yellow-700">
                You've studied for {stats.currentStreak} days in a row!
              </p>
            </div>
            <Trophy className="text-yellow-600" size={24} />
          </div>
        </motion.div>
      )}
    </div>
  );
};

export { StudyStatsComponent as StudyStats };
