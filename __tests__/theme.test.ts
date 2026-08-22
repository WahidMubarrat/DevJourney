import { tokens } from '@/theme';

describe('theme', () => {
  it('exposes the DESIGN.md core palette', () => {
    expect(tokens.colors.background).toBe('#0B1220');
    expect(tokens.colors.primary).toBe('#10B981');
  });

  it('type colors match the DESIGN.md assignments', () => {
    expect(tokens.typeColors.problem).toBe('#60A5FA');
    expect(tokens.typeColors.hackathon).toBe('#A78BFA');
    expect(tokens.typeColors.skill).toBe('#A3E635');
    expect(tokens.typeColors.certification).toBe('#FBBF24');
  });
});
