export type SectionBox = { id: string; top: number; bottom: number };

/** The section under the reading line, or null when the line is outside all of them. */
export function activeSection(sections: readonly SectionBox[], line: number): string | null {
  return sections.find((s) => s.top <= line && line < s.bottom)?.id ?? null;
}
