/**
 * Wikimedia Commons, where the public-domain paintings come from. scripts/fetch-art.ts downloads
 * each one once into public/art/; the site never hotlinks Commons at runtime.
 *
 * Since 2026 Wikimedia only serves thumbnails at fixed widths and rejects hotlinks to any other
 * width (HTTP 400/429), so every requested width is snapped up to one of these steps.
 * https://www.mediawiki.org/wiki/Common_thumbnail_sizes
 */
export const WIKIMEDIA_STEPS = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840] as const;

export type CommonsFile = {
  /** File name exactly as on Commons, without the "File:" prefix. */
  name: string;
  /** First one and two hex chars of md5(name with underscores), e.g. "d/df". Checked by tests. */
  hash: string;
  width: number;
  height: number;
};

const UPLOAD = "https://upload.wikimedia.org/wikipedia/commons";

const encodeName = (name: string) => encodeURIComponent(name.replace(/ /g, "_"));

export function snapToStep(width: number): number {
  return WIKIMEDIA_STEPS.find((step) => step >= width) ?? WIKIMEDIA_STEPS[WIKIMEDIA_STEPS.length - 1];
}

export function commonsOriginalUrl(file: CommonsFile): string {
  return `${UPLOAD}/${file.hash}/${encodeName(file.name)}`;
}

/** A thumbnail at least `width` wide, or the original when a thumb would have to upscale. */
export function commonsThumbUrl(file: CommonsFile, width: number): string {
  const step = snapToStep(width);
  if (step >= file.width) return commonsOriginalUrl(file);
  const name = encodeName(file.name);
  return `${UPLOAD}/thumb/${file.hash}/${name}/${step}px-${name}`;
}

/**
 * The file the fetch script downloads: a 1920px thumb, or the original when smaller.
 * Big enough for a retina hero, without pulling 6000px museum scans.
 */
export function commonsSourceUrl(file: CommonsFile): string {
  return commonsThumbUrl(file, 1920);
}

export function commonsPageUrl(file: CommonsFile): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeName(file.name)}`;
}
