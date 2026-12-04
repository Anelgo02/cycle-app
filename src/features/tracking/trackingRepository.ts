// Auto-generated repository for tracking domain
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';

import type { CycleLog,
   CreateCycleLogInput,
   UpdateCycleLogInput,
   DiaryEntry,
   CreateDiaryEntryInput,
   UpdateDiaryEntryInput,
   DiaryMood,
   FlowIntensity,
 } from '@/domain/tracking/types';

import {
  validateCreateCycleLogInput,
  validateUpdateCycleLogInput,
  validateCreateDiaryEntryInput,
  validateUpdateDiaryEntryInput,
  TrackingDomainError,
  validateDiaryMood
} from '@/domain/tracking/trackingValidation';

// -----------------------------------------------------------------------------
// Domain error for repository operations
export class TrackingRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TrackingRepositoryError';
  }
}

// -----------------------------------------------------------------------------
// Repository interface – CRUD per userId
export interface TrackingRepository {
  // Cycle logs
  listCycleLogs(userId: string): Promise<CycleLog[]>;
  createCycleLog(
    userId: string,
    input: CreateCycleLogInput
  ): Promise<CycleLog>;
  updateCycleLog(
    userId: string,
    logId: string,
    patch: UpdateCycleLogInput
  ): Promise<CycleLog>;
  deleteCycleLog(userId: string, logId: string): Promise<void>;

  // Diary entries
  listDiaryEntries(userId: string): Promise<DiaryEntry[]>;
  createDiaryEntry(
    userId: string,
    input: CreateDiaryEntryInput
  ): Promise<DiaryEntry>;
  updateDiaryEntry(
    userId: string,
    entryId: string,
    patch: UpdateDiaryEntryInput
  ): Promise<DiaryEntry>;
  deleteDiaryEntry(userId: string, entryId: string): Promise<void>;
}

// -----------------------------------------------------------------------------
// Helper mapping functions – snake_case <-> camelCase
function mapCycleLogRow(row: Database['public']['Tables']['cycle_logs']['Row']): CycleLog {
  return {
    id: row.id,
    userId: row.user_id,
    startDate: row.period_start_date,
    endDate: row.period_end_date,
    flowIntensity: (row.flow_intensity as unknown as FlowIntensity | null),
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDiaryEntryRow(
  row: Database['public']['Tables']['diary_entries']['Row']
): DiaryEntry {
  return {
    id: row.id,
    userId: row.user_id,
    entryDate: row.entry_date,
    mood: validateDiaryMood(row.mood as DiaryMood | null),
    symptoms: row.symptoms,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// -----------------------------------------------------------------------------
// In-memory implementation – isolated per userId
export class InMemoryTrackingRepository implements TrackingRepository {
  // Map<userId, { logs: Map<logId, CycleLog>; diaries: Map<entryId, DiaryEntry> }>"
  private readonly store = new Map<string,
    {
      logs: Map<string, CycleLog>;
      diaries: Map<string, DiaryEntry>;
    }>();

  constructor(private readonly nowProvider: () => string = () => new Date().toISOString()) {}

  // Utility to get or create user store
  private getOrCreateStore(userId: string) {
    let s = this.store.get(userId);
    if (!s) {
      s = { logs: new Map(), diaries: new Map() };
      this.store.set(userId, s);
    }
    return s;
  }

  async listCycleLogs(userId: string): Promise<CycleLog[]> {
    const s = this.getOrCreateStore(userId);
    return Array.from(s.logs.values());
  }

  async createCycleLog(
    userId: string,
    input: CreateCycleLogInput
  ): Promise<CycleLog> {
    const validated = validateCreateCycleLogInput(input);
    const s = this.getOrCreateStore(userId);
    const id = crypto.randomUUID();
    const now = this.nowProvider();
    const log: CycleLog = {
      id,
      userId,
      startDate: validated.startDate,
      endDate: validated.endDate,
      flowIntensity: validated.flowIntensity,
      notes: validated.notes,
      createdAt: now,
      updatedAt: now,
    };
    s.logs.set(id, log);
    return { ...log };
  }

  async updateCycleLog(
    userId: string,
    logId: string,
    patch: UpdateCycleLogInput
  ): Promise<CycleLog> {
    const s = this.getOrCreateStore(userId);
    const current = s.logs.get(logId);
    if (!current) throw new TrackingRepositoryError('CycleLog not found');
    const validated = validateUpdateCycleLogInput(current, patch);
    const updated: CycleLog = {
      ...current,
      startDate: validated.startDate,
      endDate: validated.endDate,
      flowIntensity: validated.flowIntensity,
      notes: validated.notes,
      updatedAt: this.nowProvider(),
    };
    s.logs.set(logId, updated);
    return { ...updated };
  }

  async deleteCycleLog(userId: string, logId: string): Promise<void> {
    const s = this.getOrCreateStore(userId);
    if (!s.logs.delete(logId)) {
      throw new TrackingRepositoryError('CycleLog not found');
    }
  }

  async listDiaryEntries(userId: string): Promise<DiaryEntry[]> {
    const s = this.getOrCreateStore(userId);
    return Array.from(s.diaries.values());
  }

  async createDiaryEntry(
    userId: string,
    input: CreateDiaryEntryInput
  ): Promise<DiaryEntry> {
    const validated = validateCreateDiaryEntryInput(input);
    const s = this.getOrCreateStore(userId);
    const id = crypto.randomUUID();
    const now = this.nowProvider();
    const entry: DiaryEntry = {
      id,
      userId,
      entryDate: validated.entryDate,
      mood: validated.mood,
      symptoms: validated.symptoms,
      content: validated.content,
      createdAt: now,
      updatedAt: now,
    };
    s.diaries.set(id, entry);
    return { ...entry };
  }

  async updateDiaryEntry(
    userId: string,
    entryId: string,
    patch: UpdateDiaryEntryInput
  ): Promise<DiaryEntry> {
    const s = this.getOrCreateStore(userId);
    const current = s.diaries.get(entryId);
    if (!current) throw new TrackingRepositoryError('DiaryEntry not found');
    const validated = validateUpdateDiaryEntryInput(current, patch);
    const updated: DiaryEntry = {
      ...current,
      entryDate: validated.entryDate,
      mood: validated.mood,
      symptoms: validated.symptoms,
      content: validated.content,
      updatedAt: this.nowProvider(),
    };
    s.diaries.set(entryId, updated);
    return { ...updated };
  }

  async deleteDiaryEntry(userId: string, entryId: string): Promise<void> {
    const s = this.getOrCreateStore(userId);
    if (!s.diaries.delete(entryId)) {
      throw new TrackingRepositoryError('DiaryEntry not found');
    }
  }
}

// -----------------------------------------------------------------------------
// Supabase implementation – mapping snake_case columns
export class SupabaseTrackingRepository implements TrackingRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  // Cycle logs
  async listCycleLogs(userId: string): Promise<CycleLog[]> {
    const { data, error } = await this.client
      .from('cycle_logs')
      .select('*')
      .eq('user_id', userId);
    if (error) throw new TrackingRepositoryError(error.message);
    return (data ?? []).map(mapCycleLogRow);
  }

  async createCycleLog(
    userId: string,
    input: CreateCycleLogInput
  ): Promise<CycleLog> {
    const validated = validateCreateCycleLogInput(input);
    const { data, error } = await this.client
      .from('cycle_logs')
          .insert({
            user_id: userId,
            period_start_date: validated.startDate,
            period_end_date: validated.endDate ?? null,
            flow_intensity: validated.flowIntensity ?? null,
            notes: validated.notes ?? ''
          })
      .select('*')
      .single();
    if (error || !data) {
      throw new TrackingRepositoryError(error?.message ?? 'Insert failed');
    }
    return mapCycleLogRow(data);
  }

  async updateCycleLog(
    userId: string,
    logId: string,
    patch: UpdateCycleLogInput
  ): Promise<CycleLog> {
const { data: rawCurrent, error: fetchError } = await this.client
            .from('cycle_logs')
            .select('*')
            .eq('id', logId)
            .eq('user_id', userId)
            .single();
          if (fetchError || !rawCurrent) {
            throw new TrackingRepositoryError(fetchError?.message ?? 'Log not found');
          }

          const current = mapCycleLogRow(rawCurrent);
          const validated = validateUpdateCycleLogInput(current, patch);
    const { data, error } = await this.client
      .from('cycle_logs')
          .update({
            period_start_date: validated.startDate,
            period_end_date: validated.endDate ?? null,
            flow_intensity: validated.flowIntensity ?? null,
            notes: validated.notes ?? ''
          })
      .eq('id', logId)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error || !data) {
      throw new TrackingRepositoryError(error?.message ?? 'Update failed');
    }
    return mapCycleLogRow(data);
  }

  async deleteCycleLog(userId: string, logId: string): Promise<void> {
    const { error } = await this.client
      .from('cycle_logs')
      .delete()
      .eq('id', logId)
      .eq('user_id', userId);
    if (error) throw new TrackingRepositoryError(error.message);
  }

  // Diary entries
  async listDiaryEntries(userId: string): Promise<DiaryEntry[]> {
    const { data, error } = await this.client
      .from('diary_entries')
      .select('*')
      .eq('user_id', userId);
    if (error) throw new TrackingRepositoryError(error.message);
    return (data ?? []).map(mapDiaryEntryRow);
  }

  async createDiaryEntry(
    userId: string,
    input: CreateDiaryEntryInput
  ): Promise<DiaryEntry> {
    const validated = validateCreateDiaryEntryInput(input);
    const { data, error } = await this.client
      .from('diary_entries')
      .insert({
        user_id: userId,
        entry_date: validated.entryDate,
        mood: validated.mood ?? undefined,
        symptoms: validated.symptoms ?? [],
        content: validated.content ?? '',
      })
      .select('*')
      .single();
    if (error || !data) {
      throw new TrackingRepositoryError(error?.message ?? 'Insert failed');
    }
    return mapDiaryEntryRow(data);
  }

  async updateDiaryEntry(
    userId: string,
    entryId: string,
    patch: UpdateDiaryEntryInput
  ): Promise<DiaryEntry> {
const { data: rawCurrent, error: fetchError } = await this.client
            .from('diary_entries')
            .select('*')
            .eq('id', entryId)
            .eq('user_id', userId)
            .single();
          if (fetchError || !rawCurrent) {
            throw new TrackingRepositoryError(fetchError?.message ?? 'Entry not found');
          }

          const current = mapDiaryEntryRow(rawCurrent);
          const validated = validateUpdateDiaryEntryInput(current, patch);
    const { data, error } = await this.client
      .from('diary_entries')
      .update({
        entry_date: validated.entryDate,
        mood: validated.mood ?? undefined,
        symptoms: validated.symptoms ?? [],
        content: validated.content ?? '',
      })
      .eq('id', entryId)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error || !data) {
      throw new TrackingRepositoryError(error?.message ?? 'Update failed');
    }
    return mapDiaryEntryRow(data);
  }

  async deleteDiaryEntry(userId: string, entryId: string): Promise<void> {
    const { error } = await this.client
      .from('diary_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', userId);
    if (error) throw new TrackingRepositoryError(error.message);
  }
}
