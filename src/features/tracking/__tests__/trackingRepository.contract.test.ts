// Contract tests for TrackingRepository implementations
import { InMemoryTrackingRepository, SupabaseTrackingRepository } from '../trackingRepository';
import type {
  CreateCycleLogInput,
  CreateDiaryEntryInput,
  UpdateCycleLogInput,
  UpdateDiaryEntryInput,
} from '@/domain/tracking/types';
import { TrackingDomainError } from '@/domain/tracking/trackingValidation';

// Helper to create a mock Supabase client that mimics the subset of API used by SupabaseTrackingRepository.
function createMockSupabaseClient(initialCycleLogs: any[] = [], initialDiaryEntries: any[] = []) {
  const cycleLogsMap = new Map<string, any>();
  for (const row of initialCycleLogs) {
    cycleLogsMap.set(row.id, { ...row });
  }
  const diaryEntriesMap = new Map<string, any>();
  for (const row of initialDiaryEntries) {
    diaryEntriesMap.set(row.id, { ...row });
  }

  function buildQuery(table: string) {
    let filters: Array<[string, any]> = [];
    let operation: 'select' | 'insert' | 'update' | 'delete' | null = null;
    let payload: any = null;

    const builder: any = {
      select: () => builder,
      eq: (col: string, val: any) => {
        filters.push([col, val]);
        return builder;
      },
      insert: (data: any) => {
        operation = 'insert';
        payload = data;
        return builder;
      },
      update: (data: any) => {
        operation = 'update';
        payload = data;
        return builder;
      },
      delete: () => {
        operation = 'delete';
        return builder;
      },
      single: async () => {
        const map = table === 'cycle_logs' ? cycleLogsMap : diaryEntriesMap;
        if (operation === 'insert') {
          const now = '2026-12-03T19:00:00.000Z';
          const id = crypto.randomUUID();
          const row = { ...payload, id, created_at: now, updated_at: now };
          map.set(id, row);
          return { data: { ...row }, error: null };
        }
        if (operation === 'update') {
          const [col, val] = filters[0];
          const existing = map.get(val);
          if (!existing) {
            return { data: null, error: { message: 'Not found' } };
          }
          const now = '2026-12-03T19:00:00.000Z';
          const updated = { ...existing, ...payload, updated_at: now };
          map.set(val, updated);
          return { data: { ...updated }, error: null };
        }
        // delete operation returns nothing
        if (operation === 'delete') {
          const [col, val] = filters[0];
          map.delete(val);
          return { data: null, error: null };
        }
        // select without single
        let rows = Array.from(map.values());
        for (const [c, v] of filters) {
          rows = rows.filter((r: any) => r[c] == v);
        }
        return { data: rows, error: null };
      },
    } as any;

    // thenable for list queries without .single()
    builder.then = (resolve: any, reject: any) => {
      const result = builder.single();
      Promise.resolve(result).then(resolve, reject);
    };

    return builder;
  }

  return {
    from: jest.fn((table: string) => buildQuery(table)),
  } as unknown as any;
}

function runTrackingRepositoryContractTests(name: string, createRepo: () => any) {
  describe(`TrackingRepository contract (${name})`, () => {
    it('creates and retrieves cycle logs correctly', async () => {
      const repo = createRepo();
      const log = await repo.createCycleLog('user-1', {
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        flowIntensity: null,
        notes: 'test note',
      });
      expect(log.userId).toBe('user-1');
      const list = await repo.listCycleLogs('user-1');
      expect(list.length).toBe(1);
      expect(list[0].id).toBe(log.id);
    });

    it('updates and deletes cycle logs correctly', async () => {
      const repo = createRepo();
      const log = await repo.createCycleLog('user-2', {
        startDate: '2026-11-01',
        endDate: null,
        flowIntensity: 'light',
        notes: '',
      });
      const updated = await repo.updateCycleLog('user-2', log.id, {
        endDate: '2026-11-10',
        notes: 'updated note',
      });
      expect(updated.endDate).toBe('2026-11-10');
      expect(updated.notes).toBe('updated note');
      await repo.deleteCycleLog('user-2', log.id);
      const afterDelete = await repo.listCycleLogs('user-2');
      expect(afterDelete.length).toBe(0);
    });

    it('creates and retrieves diary entries correctly', async () => {
      const repo = createRepo();
      const entry = await repo.createDiaryEntry('user-3', {
        entryDate: '2026-12-01',
        mood: null,
        symptoms: ['headache'],
        content: 'felt bad',
      });
      expect(entry.userId).toBe('user-3');
      const list = await repo.listDiaryEntries('user-3');
      expect(list.length).toBe(1);
      expect(list[0].id).toBe(entry.id);
    });

    it('updates and deletes diary entries correctly', async () => {
      const repo = createRepo();
      const entry = await repo.createDiaryEntry('user-4', {
        entryDate: '2026-11-01',
        mood: 'energetic',
        symptoms: [],
        content: '',
      });
      const updated = await repo.updateDiaryEntry('user-4', entry.id, {
        mood: 'tired',
        content: 'more info',
      });
      expect(updated.mood).toBe('tired');
      expect(updated.content).toBe('more info');
      await repo.deleteDiaryEntry('user-4', entry.id);
      const afterDelete = await repo.listDiaryEntries('user-4');
      expect(afterDelete.length).toBe(0);
    });

    it('isolates data per user', async () => {
      const repo = createRepo();
      const logA = await repo.createCycleLog('alice', { startDate: '2026-12-01', endDate: null, flowIntensity: null, notes: '' });
      const logB = await repo.createCycleLog('bob', { startDate: '2026-12-02', endDate: null, flowIntensity: null, notes: '' });
      const listA = await repo.listCycleLogs('alice');
      const listB = await repo.listCycleLogs('bob');
      expect(listA.length).toBe(1);
      expect(listB.length).toBe(1);
      expect(listA[0].id).toBe(logA.id);
      expect(listB[0].id).toBe(logB.id);
    });

    it('validates inputs and throws TrackingDomainError', async () => {
      const repo = createRepo();
      await expect(
        repo.createCycleLog('user-5', {
          startDate: '2026-12-05',
          endDate: '2026-12-01', // invalid
          flowIntensity: null,
          notes: '',
        })
      ).rejects.toThrow(TrackingDomainError);
      await expect(
        repo.createDiaryEntry('user-5', {
          entryDate: 'invalid-date',
          mood: null,
          symptoms: [],
          content: '',
        })
      ).rejects.toThrow(TrackingDomainError);
    });
  });
}

runTrackingRepositoryContractTests('InMemoryTrackingRepository', () => new InMemoryTrackingRepository(() => '2026-12-03T19:00:00.000Z'));

runTrackingRepositoryContractTests(
  'SupabaseTrackingRepository (mocked client)',
  () => new SupabaseTrackingRepository(createMockSupabaseClient())
);
