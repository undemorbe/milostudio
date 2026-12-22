/**
 * Archive easter egg. This is a story device, not security.
 * `unlockCode: null` means every attempt is denied (MVP behaviour).
 * Later episodes can set a real puzzle answer here.
 */
export const archiveConfig = {
  codeLength: 4,
  unlockCode: null as string | null,
} as const;

export function checkArchiveCode(code: string): boolean {
  if (!/^\d{4}$/.test(code)) return false;
  return archiveConfig.unlockCode !== null && code === archiveConfig.unlockCode;
}
