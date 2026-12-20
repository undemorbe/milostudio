/**
 * Central brand + contact configuration.
 * Social URLs are intentionally null until real accounts are supplied:
 * the dock renders them as "soon" labels instead of inventing profiles.
 */
export type SocialLink = {
  id: "tiktok" | "instagram" | "youtube" | "email";
  label: string;
  /** null = not configured yet. Never fill with a guessed account. */
  href: string | null;
};

export const siteConfig = {
  name: "MILO VISUAL LAB",
  shortName: "Milo Visual Lab",
  tagline: "SMALL IDEAS. BIG CITY.",
  supportingLine: "Rebuilding NYC's local legends: websites, merch & visual identity.",
  location: "BROOKLYN, NY",
  availability: "OPEN FOR WORK",
  timezone: "America/New_York",
  /** Set NEXT_PUBLIC_SITE_URL in the deployment environment. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  seo: {
    title: "Milo Visual Lab — NYC Design Studio",
    description:
      "Rebuilding NYC’s local legends — websites, merch & visual identity. Meet Milo and explore the latest design concept.",
  },
  socials: [
    { id: "tiktok", label: "TikTok", href: null },
    { id: "instagram", label: "Instagram", href: null },
    { id: "youtube", label: "YouTube", href: null },
    { id: "email", label: "Email", href: null },
  ] satisfies SocialLink[],
  /** Swappable 3D assets. null = use the procedural stand-in built in code. */
  models: {
    milo: null as string | null,
    environment: null as string | null,
  },
  features: {
    snow: true,
    shadows: true,
    pointerParallax: true,
  },
} as const;
