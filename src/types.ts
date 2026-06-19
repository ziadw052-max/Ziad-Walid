/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

export type ChildLevel = 'letters' | 'words' | 'sentences';

export interface ChildProfile {
  uid: string;
  name: string;
  age: number; // 4 to 10
  avatar: string; // Cartoon buddy avatar
  companionId: 'arnoub' | 'mishmish' | 'toty' | 'shatoor'; // Selected cartoon companion
  companionLevel: number; // Mascot level that grows with points
  stars: number; // ⭐ Stars earned instead of standard XP
  gems: number; // 💎 Gems earned
  streak: number; // 🔥 Active consecutive days
  completedLessons: string[]; // List of completed lesson IDs
  lastActive: string; // ISO timestamp
  playtimeSpentToday: number; // in minutes (calculated/tracked)
  dailyLimitAllowed: number; // parents configurable limit in minutes (e.g. 15, 30, 45, 60)
  parentPin: string; // 4-digit PIN for parental screen protection
  level: ChildLevel;
  unlockedBadges: string[];
  learningLanguage: 'ar' | 'en';
}

export type ExerciseType =
  | 'letter-trace'          // Finger letter tracing on Canvas
  | 'match-images'          // Match friendly images containing animals / letters
  | 'bubble-pop'            // Popping letters in order
  | 'multiple-choice-kids'  // Clean options with colorful buttons and custom emoji helpers
  | 'voice-pronounce';      // Pronounce word to Mascot

export interface KidExercise {
  id: string;
  type: ExerciseType;
  promptAr: string;        // Kid instructions (e.g., "ساعد أرنوب في كتابة حرف الألف!")
  promptEn: string;
  targetContent: string;   // The letter (e.g. 'أ') or word
  options?: string[];      // Multiple options with emojis
  correctAnswer: string;   // Correct match/word
  hintImage?: string;      // Visual Unsplash/cartoon reference
}

export interface KidLesson {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;            // Cute animal or symbol emoji
  category: 'letters' | 'numbers' | 'animals' | 'values' | 'colors' | 'custom-ai';
  starsReward: number;
  exercises: KidExercise[];
}

export interface KidUnit {
  id: string;
  titleAr: string;
  titleEn: string;
  level: ChildLevel;
  lessons: KidLesson[];
}

export interface CompanionInfo {
  id: string;
  nameAr: string;
  nameEn: string;
  avatar: string;
  descriptionAr: string;
  descriptionEn: string;
  evolutionStages: string[]; // Evolving emojis/avatars
}

export interface Badge {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  starsRequired: number;
}

export interface KidChatMessage {
  id: string;
  sender: 'child' | 'companion';
  text: string;
  companionEmotion?: 'happy' | 'excited' | 'cheering' | 'thinking';
  timestamp: string;
}
