import { emailSchema, entrySchema, loginSchema, registerSchema } from '@/lib/schemas';

describe('auth schemas', () => {
  it('rejects invalid emails', () => {
    expect(emailSchema.safeParse('nope').success).toBe(false);
    expect(emailSchema.safeParse('').success).toBe(false);
  });

  it('accepts valid emails', () => {
    expect(emailSchema.safeParse('student@iut-dhaka.edu').success).toBe(true);
  });

  it('requires 6+ char passwords', () => {
    const bad = loginSchema.safeParse({ email: 'a@b.co', password: '12345' });
    expect(bad.success).toBe(false);
    const good = loginSchema.safeParse({ email: 'a@b.co', password: '123456' });
    expect(good.success).toBe(true);
  });

  it('requires a display name on register', () => {
    const bad = registerSchema.safeParse({ displayName: '', email: 'a@b.co', password: '123456' });
    expect(bad.success).toBe(false);
  });

  it('accepts a valid problem entry payload', () => {
    const good = entrySchema.safeParse({
      type: 'problem',
      title: 'Two Sum',
      notes: '',
      link: 'https://leetcode.com/problems/two-sum/',
      tags: ['Arrays', 'arrays', 'LeetCode'],
      occurred_on: '2026-08-23',
      metadata: { platform: 'LeetCode', difficulty: 'easy', topic: 'arrays' },
    });
    expect(good.success).toBe(true);
    expect(good.data.tags).toEqual(['arrays', 'leetcode']);
  });

  it('rejects bad entry metadata before network calls', () => {
    const bad = entrySchema.safeParse({
      type: 'skill',
      title: 'React Native',
      tags: [],
      occurred_on: '2026-08-23',
      metadata: { category: '', level: 'wizard' },
    });
    expect(bad.success).toBe(false);
  });
});
