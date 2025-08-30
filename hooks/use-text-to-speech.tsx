
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { HumeClient } from 'hume';
import type { HumeConfig, PlaybackState } from '@/lib/types';
import { HUME_AI_CONFIG } from '@/lib/constants';

interface UseTextToSpeechOptions {
  onWordHighlight?: (wordIndex: number) => void;
  onPlaybackEnd?: () => void;
  onError?: (error: string) => void;
}

interface UseTextToSpeechReturn {
  playbackState: PlaybackState;
  speak: (text: string, startFromWord?: number) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setSpeed: (speed: number) => void;
  setVolume: (volume: number) => void;
  isLoading: boolean;
  error: string | null;
  audioData: number[];
  humeConfig: HumeConfig;
  updateHumeConfig: (config: Partial<HumeConfig>) => void;
}

export const useTextToSpeech = (options: UseTextToSpeechOptions = {}): UseTextToSpeechReturn => {
  const { onWordHighlight, onPlaybackEnd, onError } = options;
  
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    isPaused: false,
    currentPosition: 0,
    speed: 1,
    volume: 1,
    currentWordIndex: 0
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioData, setAudioData] = useState<number[]>([]);
  const [humeConfig, setHumeConfig] = useState<HumeConfig>({
    apiKey: HUME_AI_CONFIG.defaultApiKey,
    voiceId: HUME_AI_CONFIG.defaultVoiceId,
    speed: 1,
    pitch: 0,
    emotion: 'neutral'
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wordsRef = useRef<string[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize audio context for visualization
  useEffect(() => {
    const initAudioContext = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
      } catch (err) {
        console.warn('AudioContext not available:', err);
      }
    };
    
    initAudioContext();
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Update audio visualization data
  const updateAudioVisualization = useCallback(() => {
    if (!analyserRef.current) return;
    
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    const normalizedData = Array.from(dataArray).map(value => value / 255);
    setAudioData(normalizedData);
    
    if (playbackState.isPlaying && !playbackState.isPaused) {
      animationFrameRef.current = requestAnimationFrame(updateAudioVisualization);
    }
  }, [playbackState.isPlaying, playbackState.isPaused]);

  // Simulate word highlighting (since we don't have actual word timing from Hume AI)
  const simulateWordHighlighting = useCallback((words: string[], duration: number) => {
    const wordsPerSecond = words.length / duration;
    let currentWordIndex = playbackState.currentWordIndex;
    
    const highlightNextWord = () => {
      if (currentWordIndex < words.length && playbackState.isPlaying && !playbackState.isPaused) {
        onWordHighlight?.(currentWordIndex);
        setPlaybackState(prev => ({ ...prev, currentWordIndex }));
        currentWordIndex++;
        
        const delay = (1000 / wordsPerSecond) / playbackState.speed;
        timeoutRef.current = setTimeout(highlightNextWord, delay);
      }
    };
    
    highlightNextWord();
  }, [playbackState.isPlaying, playbackState.isPaused, playbackState.speed, playbackState.currentWordIndex, onWordHighlight]);

  // Convert text to speech using Hume AI SDK
  const convertTextToSpeech = async (text: string): Promise<Blob> => {
    // Check if user has valid API credentials
    if (humeConfig.apiKey.includes('YOUR_HUME_API_KEY_HERE') || 
        !humeConfig.apiKey.trim()) {
      throw new Error('Please update your Hume AI API key in the configuration');
    }

    try {
      // Initialize the Hume client
      const hume = new HumeClient({ 
        apiKey: humeConfig.apiKey
      });

      // Generate speech using the TTS API
      const response = await hume.tts.synthesizeJson({
        utterances: [{
          voice: humeConfig.voiceId ? { id: humeConfig.voiceId } : undefined,
          text: text,
          description: humeConfig.emotion && humeConfig.emotion !== 'neutral' ? humeConfig.emotion : undefined
        }]
      });

      if (!response.generations || response.generations.length === 0) {
        throw new Error('No audio generated from Hume AI');
      }

      // Convert base64 audio to blob
      const base64Audio = response.generations[0].audio;
      
      // Convert base64 to binary string, then to Uint8Array for browser compatibility
      const binaryString = atob(base64Audio);
      const audioBuffer = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        audioBuffer[i] = binaryString.charCodeAt(i);
      }
      
      const blob = new Blob([audioBuffer], { type: 'audio/wav' });
      
      return blob;
    } catch (error) {
      console.error('Hume AI TTS Error:', error);
      if (error instanceof Error) {
        throw new Error(`Hume AI TTS Error: ${error.message}`);
      }
      throw new Error('Unknown error occurred with Hume AI TTS');
    }
  };

  const speak = useCallback(async (text: string, startFromWord = 0) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Parse text into words
      const words = text.split(/\s+/).filter(word => word.length > 0);
      wordsRef.current = words;
      
      // Use Web Speech API as fallback if no valid Hume AI credentials
      const useFallback = humeConfig.apiKey.includes('YOUR_HUME_API_KEY_HERE') || 
                         !humeConfig.apiKey.trim();
      
      if (useFallback) {
        // Fallback to Web Speech API for demo
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = playbackState.speed;
          utterance.volume = playbackState.volume;
          utterance.pitch = 1;
          
          utterance.onstart = () => {
            setPlaybackState(prev => ({ 
              ...prev, 
              isPlaying: true, 
              isPaused: false,
              currentWordIndex: startFromWord 
            }));
            
            // Estimate duration for word highlighting
            const estimatedDuration = (words.length * 60) / (200 * playbackState.speed); // Assume 200 WPM
            simulateWordHighlighting(words, estimatedDuration);
            updateAudioVisualization();
          };
          
          utterance.onend = () => {
            setPlaybackState(prev => ({ 
              ...prev, 
              isPlaying: false, 
              isPaused: false,
              currentWordIndex: 0 
            }));
            onPlaybackEnd?.();
          };
          
          utterance.onerror = (event) => {
            const errorMessage = `Speech synthesis error: ${event.error}`;
            setError(errorMessage);
            onError?.(errorMessage);
          };
          
          speechSynthesis.speak(utterance);
        } else {
          throw new Error('Speech synthesis not supported in this browser');
        }
      } else {
        // Use Hume AI API
        const audioBlob = await convertTextToSpeech(text);
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Create audio element
        if (audioRef.current) {
          audioRef.current.pause();
          URL.revokeObjectURL(audioRef.current.src);
        }
        
        audioRef.current = new Audio(audioUrl);
        audioRef.current.playbackRate = playbackState.speed;
        audioRef.current.volume = playbackState.volume;
        
        // Connect to audio context for visualization
        if (audioContextRef.current && analyserRef.current) {
          const source = audioContextRef.current.createMediaElementSource(audioRef.current);
          source.connect(analyserRef.current);
          analyserRef.current.connect(audioContextRef.current.destination);
        }
        
        audioRef.current.onplay = () => {
          setPlaybackState(prev => ({ 
            ...prev, 
            isPlaying: true, 
            isPaused: false,
            currentWordIndex: startFromWord 
          }));
          simulateWordHighlighting(words, audioRef.current?.duration || 0);
          updateAudioVisualization();
        };
        
        audioRef.current.onended = () => {
          setPlaybackState(prev => ({ 
            ...prev, 
            isPlaying: false, 
            isPaused: false,
            currentWordIndex: 0 
          }));
          onPlaybackEnd?.();
        };
        
        audioRef.current.onerror = () => {
          const errorMessage = 'Audio playback error';
          setError(errorMessage);
          onError?.(errorMessage);
        };
        
        await audioRef.current.play();
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [humeConfig, playbackState.speed, playbackState.volume, simulateWordHighlighting, updateAudioVisualization, onPlaybackEnd, onError]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    } else {
      speechSynthesis.pause();
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setPlaybackState(prev => ({ ...prev, isPaused: true, isPlaying: false }));
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play();
    } else {
      speechSynthesis.resume();
    }
    
    setPlaybackState(prev => ({ ...prev, isPaused: false, isPlaying: true }));
    updateAudioVisualization();
  }, [updateAudioVisualization]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } else {
      speechSynthesis.cancel();
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setPlaybackState(prev => ({ 
      ...prev, 
      isPlaying: false, 
      isPaused: false,
      currentWordIndex: 0,
      currentPosition: 0 
    }));
  }, []);

  const setSpeed = useCallback((speed: number) => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
    setPlaybackState(prev => ({ ...prev, speed }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    setPlaybackState(prev => ({ ...prev, volume }));
  }, []);

  const updateHumeConfig = useCallback((config: Partial<HumeConfig>) => {
    setHumeConfig(prev => ({ ...prev, ...config }));
  }, []);

  return {
    playbackState,
    speak,
    pause,
    resume,
    stop,
    setSpeed,
    setVolume,
    isLoading,
    error,
    audioData,
    humeConfig,
    updateHumeConfig
  };
};
