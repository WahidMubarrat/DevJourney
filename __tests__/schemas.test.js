import { emailSchema, loginSchema, registerSchema } from '@/lib/schemas';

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
});
