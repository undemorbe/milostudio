/** Whether heavy moving pictures are welcome: no reduced-motion setting and no Save-Data. Browser only. */
export function filmsAllowed(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
