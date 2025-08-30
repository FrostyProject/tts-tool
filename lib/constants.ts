
// Constants for the TTS Study Tool
export const DEFAULT_STUDY_STATS = {
  totalSessionTime: 0,
  totalWordsRead: 0,
  averageReadingSpeed: 0,
  currentStreak: 0,
  longestStreak: 0,
  sessionsCompleted: 0,
  comprehensionAverage: 0,
};

export const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export const SAMPLE_STUDY_CONTENT = {
  id: 'sample-1',
  title: 'The Science of Learning',
  content: `Learning is a fundamental aspect of human cognition that involves acquiring new knowledge, skills, behaviors, or understanding through experience, study, or instruction. The process of learning occurs throughout our lives and is essential for personal growth, adaptation, and success.

Modern neuroscience has revealed fascinating insights about how our brains process and retain information. When we learn something new, our neurons form new connections called synapses. These connections strengthen with repetition and practice, creating what scientists call neural pathways. The more we use these pathways, the stronger they become, making it easier to recall information later.

There are several types of learning that occur in different ways. Declarative learning involves facts and information that we can consciously recall, such as historical dates or scientific formulas. Procedural learning, on the other hand, involves skills and habits that become automatic with practice, like riding a bicycle or typing on a keyboard.

The spacing effect is one of the most powerful principles in learning science. This phenomenon shows that information is better retained when study sessions are spread out over time rather than crammed into a single session. This distributed practice allows our brains to consolidate memories more effectively.

Active recall is another crucial learning strategy. Instead of simply re-reading notes, actively testing yourself on the material forces your brain to retrieve information from memory, strengthening the neural pathways associated with that knowledge. This is why practice tests and flashcards are so effective for learning.

The importance of sleep in learning cannot be overstated. During sleep, our brains consolidate memories, transferring information from temporary storage in the hippocampus to long-term storage in the cortex. Students who get adequate sleep before and after learning sessions show significantly better retention rates.

Motivation and emotion also play critical roles in learning. When we are interested in a subject or feel emotionally connected to the material, our brains release neurotransmitters like dopamine that enhance memory formation. This is why passionate teachers and engaging content are so effective at promoting learning.

Understanding these principles can help anyone become a more effective learner. By applying techniques like spaced repetition, active recall, adequate sleep, and emotional engagement, we can optimize our brain's natural learning processes and achieve better educational outcomes.`,
  wordCount: 352,
  lastPosition: 0,
  createdAt: new Date(),
  updatedAt: new Date()
};

export const KEYBOARD_SHORTCUTS = {
  PLAY_PAUSE: ' ',
  REWIND: 'ArrowLeft',
  FAST_FORWARD: 'ArrowRight',
  SPEED_UP: 'ArrowUp',
  SPEED_DOWN: 'ArrowDown',
  TOGGLE_NOTES: 'n',
  TOGGLE_ZEN: 'z',
  BOOKMARK: 'b'
} as const;

export const HUME_AI_CONFIG = {
  // User's Hume AI credentials
  defaultApiKey: '4C0jgCd8W8nQVsLfLihW3LeeZuAORotGpGuRPPGqy8aWOLAn',
  defaultVoiceId: 'ebba4902-69de-4e01-9846-d8feba5a1a3f', // TikTok fashion influencer voice
  supportedEmotions: [
    'neutral', 'happy', 'sad', 'angry', 'fearful', 'surprised', 'calm', 'excited'
  ]
};

export const SUPPORTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'text/plain': ['.txt']
} as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
