/**
 * Archive easter egg. This is a story device, not security.
 * `unlockCode: null` means every attempt is denied (MVP behaviour).
 * Later episodes can set a real puzzle answer here.
 */
export const archiveConfig = {
  title: "RESTRICTED // 00_ARCHIVE",
  codeLength: 4,
  unlockCode: null as string | null,
  deniedMessage: "ACCESS DENIED // 00. TRY LOOKING CLOSER.",
  unlockedMessage: "ACCESS GRANTED. Episode files coming soon.",
} as const;

export function checkArchiveCode(code: string): boolean {
  if (!/^\d{4}$/.test(code)) return false;
  return archiveConfig.unlockCode !== null && code === archiveConfig.unlockCode;
}
