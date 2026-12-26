const ICONS: Record<string, (c: string) => string> = {
  figure: c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="18" r="11" fill="${c}"/><path fill="${c}" d="M36 34h28l8 30h-8l-4 26h-8l-2-22h-4l-2 22h-8l-4-26h-8z"/></svg>`,
  vase: c => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M42 10h16v12c10 4 18 16 18 32 0 22-10 36-14 36H38c-4 0-14-14-14-36 0-16 8-28 18-32z"/></svg>`,
  gear: c => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M44 8h12l3 12 9 4 10-6 8 8-6 10 4 9 12 3v12l-12 3-4 9 6 10-8 8-10-6-9 4-3 12H44l-3-12-9-4-10 6-8-8 6-10-4-9-12-3V44l12-3 4-9-6-10 8-8 10 6 9-4z"/><circle cx="50" cy="50" r="14" fill="#151515"/></svg>`,
  cube: c => `<svg viewBox="0 0 100 100"><path fill="${c}" d="M50 8l38 20v44L50 92 12 72V28z"/><path fill="#fff" opacity=".18" d="M50 8l38 20-38 20-38-20z"/></svg>`,
};

export function iconFor(icon: string, color: string): string {
  return (ICONS[icon] ?? ICONS['cube'])(color);
}
