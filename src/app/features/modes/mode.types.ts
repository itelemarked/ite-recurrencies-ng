
export type ModeTheme = 'dark' | 'light'


export type Mode = {
  theme: ModeTheme
}

export const isMode = (value: unknown): value is Mode => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate['theme'] === 'string' &&
    (candidate['theme'] === 'dark' || candidate['theme'] === 'light')
  );
}