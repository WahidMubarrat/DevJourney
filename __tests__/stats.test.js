import { activityStreak } from '@/lib/utils/stats';

describe('activityStreak', () => {
  it('counts consecutive days ending today', () => {
    expect(activityStreak(['2026-10-29', '2026-10-30', '2026-10-31'], new Date('2026-10-31'))).toBe(3);
  });

  it('allows a streak ending yesterday', () => {
    expect(activityStreak(['2026-10-29', '2026-10-30'], new Date('2026-10-31'))).toBe(2);
  });

  it('returns zero when there is a gap', () => {
    expect(activityStreak(['2026-10-29'], new Date('2026-10-31'))).toBe(0);
  });
});
