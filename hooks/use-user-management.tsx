
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, UserDocument } from '@/lib/types';
import { loadFromLocalStorage, saveToLocalStorage } from '@/lib/utils';

interface UseUserManagementReturn {
  user: User | null;
  documents: UserDocument[];
  setUser: (user: User | null) => void;
  addDocument: (document: UserDocument) => void;
  updateDocument: (documentId: string, updates: Partial<UserDocument>) => void;
  deleteDocument: (documentId: string) => void;
  getDocument: (documentId: string) => UserDocument | undefined;
  isLoading: boolean;
}

export const useUserManagement = (): UseUserManagementReturn => {
  const [user, setUserState] = useState<User | null>(null);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    const loadUserData = () => {
      try {
        const savedUser = loadFromLocalStorage<User | null>('tts-user', null);
        const savedDocuments = loadFromLocalStorage<UserDocument[]>('tts-user-documents', []);

        setUserState(savedUser);
        setDocuments(savedDocuments);
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, []);

  // Update user and save to localStorage
  const setUser = useCallback((newUser: User | null) => {
    setUserState(newUser);
    saveToLocalStorage('tts-user', newUser);
    
    // Update last active time if user exists
    if (newUser) {
      newUser.lastActiveAt = new Date();
      saveToLocalStorage('tts-user', newUser);
    }
  }, []);

  // Add a new document
  const addDocument = useCallback((document: UserDocument) => {
    setDocuments(prev => {
      const updated = [document, ...prev];
      saveToLocalStorage('tts-user-documents', updated);
      return updated;
    });
  }, []);

  // Update an existing document
  const updateDocument = useCallback((documentId: string, updates: Partial<UserDocument>) => {
    setDocuments(prev => {
      const updated = prev.map(doc =>
        doc.id === documentId ? { ...doc, ...updates } : doc
      );
      saveToLocalStorage('tts-user-documents', updated);
      return updated;
    });
  }, []);

  // Delete a document
  const deleteDocument = useCallback((documentId: string) => {
    setDocuments(prev => {
      const updated = prev.filter(doc => doc.id !== documentId);
      saveToLocalStorage('tts-user-documents', updated);
      return updated;
    });
  }, []);

  // Get a specific document
  const getDocument = useCallback((documentId: string) => {
    return documents.find(doc => doc.id === documentId);
  }, [documents]);

  // Update user's last active time periodically
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const updatedUser = { ...user, lastActiveAt: new Date() };
      setUserState(updatedUser);
      saveToLocalStorage('tts-user', updatedUser);
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [user]);

  return {
    user,
    documents,
    setUser,
    addDocument,
    updateDocument,
    deleteDocument,
    getDocument,
    isLoading
  };
};
