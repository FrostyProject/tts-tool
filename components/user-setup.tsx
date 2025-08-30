
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, BookOpen } from 'lucide-react';
import type { User as UserType } from '@/lib/types';
import { createUser } from '@/lib/utils';

interface UserSetupProps {
  onUserCreated: (user: UserType) => void;
  className?: string;
}

export const UserSetup: React.FC<UserSetupProps> = ({ onUserCreated, className = '' }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    
    try {
      const newUser = createUser(name.trim(), email.trim() || undefined);
      onUserCreated(newUser);
    } catch (error) {
      console.error('Error creating user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`max-w-md mx-auto ${className}`}
    >
      <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg mb-4">
            <User size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to TTS Study Tool</h2>
          <p className="text-gray-600">Let's get you started with your personalized learning experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Your Name *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              className="w-full p-3 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email (Optional)
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full p-3 rounded-lg border border-gray-200/50 bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={!name.trim() || isLoading}
            className="w-full p-3 bg-gradient-to-br from-primary to-primary/80 text-white rounded-lg font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                Setting up...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <BookOpen size={18} className="mr-2" />
                Start Learning
              </div>
            )}
          </button>
        </form>

        <p className="text-xs text-gray-500 text-center mt-4">
          Your information is stored locally on your device for privacy
        </p>
      </div>
    </motion.div>
  );
};
