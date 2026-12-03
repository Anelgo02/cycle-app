import {
  CycleDomainError,
  addDaysToIsoDate,
  calculateCycleSnapshot,
  createCircleProjection,
  getPhaseRanges,
  parseIsoDateToUtcMs,
} from '../cycleEngine';

describe('cycleEngine', () => {
  it('parses valid ISO dates in UTC without DST shift', () => {
    const springForward = parseIsoDateToUtcMs('2026-03-29');
    const nextDay = parseIsoDateToUtcMs('2026-03-30');
    expect((nextDay - springForward) / 86_400_000).toBe(1);
    expect(addDaysToIsoDate('2026-03-29', 1)).toBe('2026-03-30');
  });

  it('rejects malformed or non-existent calendar dates', () => {
    expect(() => parseIsoDateToUtcMs('2026-02-30')).toThrow(CycleDomainError);
    expect(() => parseIsoDateToUtcMs('03/12/2026')).toThrow(CycleDomainError);
  });

  it('computes all four phases accurately across a standard 28-day cycle', () => {
    const config = { lastPeriodStartDate: '2026-11-01', cycleLength: 28, periodLength: 5 };

    expect(calculateCycleSnapshot(config, '2026-11-01')).toMatchObject({
      dayInCycle: 1,
      phase: 'menstrual',
      isPredicted: false,
      daysUntilNextPeriod: 28,
      nextPeriodStartDate: '2026-11-29',
    });

    expect(calculateCycleSnapshot(config, '2026-11-05').phase).toBe('menstrual');
    expect(calculateCycleSnapshot(config, '2026-11-06').phase).toBe('follicular');
    expect(calculateCycleSnapshot(config, '2026-11-12').phase).toBe('follicular');
    expect(calculateCycleSnapshot(config, '2026-11-13').phase).toBe('ovulatory');
    expect(calculateCycleSnapshot(config, '2026-11-15').phase).toBe('ovulatory');
    expect(calculateCycleSnapshot(config, '2026-11-16').phase).toBe('luteal');
    expect(calculateCycleSnapshot(config, '2026-11-28')).toMatchObject({
      dayInCycle: 28,
      phase: 'luteal',
      daysUntilNextPeriod: 1,
      nextPeriodStartDate: '2026-11-29',
    });
  });

  it('wraps cleanly into predicted cycles when target date exceeds cycleLength', () => {
    const config = { lastPeriodStartDate: '2026-11-01', cycleLength: 28, periodLength: 5 };
    const predicted = calculateCycleSnapshot(config, '2026-11-29');

    expect(predicted).toMatchObject({
      dayInCycle: 1,
      cycleNumber: 2,
      isPredicted: true,
      phase: 'menstrual',
      nextPeriodStartDate: '2026-12-27',
    });
  });

  it('covers every day without gaps or overlaps for short and long cycles', () => {
    for (const [cycleLength, periodLength] of [
      [21, 5],
      [28, 5],
      [35, 6],
      [42, 7],
    ]) {
      const ranges = getPhaseRanges(cycleLength, periodLength);
      expect(ranges[0].startDay).toBe(1);
      expect(ranges[ranges.length - 1].endDay).toBe(cycleLength);

      for (let i = 1; i < ranges.length; i += 1) {
        expect(ranges[i].startDay).toBe(ranges[i - 1].endDay + 1);
      }
    }
  });

  it('throws when target date precedes lastPeriodStartDate or cycle parameters are invalid', () => {
    expect(() =>
      calculateCycleSnapshot({ lastPeriodStartDate: '2026-11-10' }, '2026-11-09')
    ).toThrow(CycleDomainError);

    expect(() =>
      calculateCycleSnapshot({ lastPeriodStartDate: '2026-11-10', cycleLength: 15 }, '2026-11-10')
    ).toThrow(CycleDomainError);

    expect(() =>
      calculateCycleSnapshot({ lastPeriodStartDate: '2026-11-10', periodLength: 12 }, '2026-11-10')
    ).toThrow(CycleDomainError);
  });

  it('enforces privacy-by-design when projecting cycle state to circles', () => {
    const snapshot = calculateCycleSnapshot(
      { lastPeriodStartDate: '2026-11-01', cycleLength: 28, periodLength: 5 },
      '2026-11-18'
    );

    expect(createCircleProjection(snapshot, 'private', 'need_empathy')).toBeNull();

    const shared = createCircleProjection(snapshot, 'circles_only', 'need_empathy');
    expect(shared).toEqual({
      phase: 'luteal',
      supportMood: 'need_empathy',
    });
    expect(shared).not.toHaveProperty('dayInCycle');
    expect(shared).not.toHaveProperty('nextPeriodStartDate');
  });
});
