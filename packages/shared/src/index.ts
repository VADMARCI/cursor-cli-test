// Shared types and utilities for Nihongo Mastery

export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type VocabCategory = 
  | 'HIRAGANA' 
  | 'KATAKANA' 
  | 'KANJI' 
  | 'WORD' 
  | 'PHRASE' 
  | 'GRAMMAR';

export type LessonCategory = 
  | 'ALPHABET' 
  | 'VOCABULARY' 
  | 'GRAMMAR' 
  | 'READING' 
  | 'LISTENING' 
  | 'CULTURE';

export type LessonStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type QuizCategory = 
  | 'VOCABULARY' 
  | 'GRAMMAR' 
  | 'READING' 
  | 'LISTENING' 
  | 'MIXED';

export type QuestionType = 
  | 'MULTIPLE_CHOICE' 
  | 'TRUE_FALSE' 
  | 'FILL_BLANK' 
  | 'MATCHING' 
  | 'TYPING';

export interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vocabulary {
  id: string;
  japanese: string;
  hiragana: string;
  romaji: string;
  english: string;
  category: VocabCategory;
  jlptLevel: JLPTLevel;
  exampleSentence?: string;
  exampleTranslation?: string;
  audioUrl?: string;
  createdAt: Date;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  category: LessonCategory;
  jlptLevel: JLPTLevel;
  order: number;
  duration: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProgress {
  id: string;
  userId: string;
  vocabularyId: string;
  mastery: number;
  correctCount: number;
  incorrectCount: number;
  lastReviewedAt?: Date;
  nextReviewAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  jlptLevel: JLPTLevel;
  category: QuizCategory;
  timeLimit?: number;
  createdAt: Date;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  vocabularyId?: string;
  questionType: QuestionType;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  order: number;
}

// Utility functions
export const JLPT_LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export const JLPT_LEVEL_LABELS: Record<JLPTLevel, string> = {
  N5: 'Beginner',
  N4: 'Elementary',
  N3: 'Intermediate',
  N2: 'Upper Intermediate',
  N1: 'Advanced',
};

export const VOCAB_CATEGORY_LABELS: Record<VocabCategory, string> = {
  HIRAGANA: 'Hiragana',
  KATAKANA: 'Katakana',
  KANJI: 'Kanji',
  WORD: 'Words',
  PHRASE: 'Phrases',
  GRAMMAR: 'Grammar',
};

export function calculateMasteryLevel(mastery: number): 'beginner' | 'learning' | 'mastered' {
  if (mastery >= 80) return 'mastered';
  if (mastery >= 30) return 'learning';
  return 'beginner';
}

export function formatStreak(days: number): string {
  if (days === 0) return 'No streak';
  if (days === 1) return '1 day';
  return `${days} days`;
}
