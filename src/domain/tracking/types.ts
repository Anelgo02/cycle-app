export type FlowIntensity = 'spotting' | 'light' | 'medium' | 'heavy';

export type DiaryMood = 'serene' | 'energetic' | 'tired' | 'sensitive' | 'anxious' | 'grateful';

// Maximum allowed lengths for various textual fields.
export const MAX_NOTES_LENGTH = 200;
export const MAX_DIARY_CONTENT_LENGTH = 1000;
export const MAX_SYMPTOMS_COUNT = 10;
export const MAX_SYMPTOM_TAG_LENGTH = 50;

export interface CycleLog {
  id: string;
  userId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  flowIntensity: FlowIntensity | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCycleLogInput {
  startDate: string;
  endDate?: string | null;
  flowIntensity?: FlowIntensity | null;
  notes?: string;
}

export interface UpdateCycleLogInput {
  startDate?: string;
  endDate?: string | null;
  flowIntensity?: FlowIntensity | null;
  notes?: string;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  entryDate: string; // YYYY-MM-DD
  mood: DiaryMood | null;
  symptoms: string[];
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDiaryEntryInput {
  entryDate: string;
  mood?: DiaryMood | null;
  symptoms?: string[];
  content?: string;
}

export interface UpdateDiaryEntryInput {
  entryDate?: string;
  mood?: DiaryMood | null;
  symptoms?: string[];
  content?: string;
}
