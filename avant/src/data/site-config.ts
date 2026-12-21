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
  supportingLine: "Website redesign and development from scratch for small businesses.",
  location: "BROOKLYN, NY",
  availability: "OPEN FOR WORK",
  timezone: "America/New_York",
  /** Set NEXT_PUBLIC_SITE_URL in the deployment environment. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  seo: {
    title: "Milo Visual Lab — website redesign and development, Brooklyn",
    description:
      "A Brooklyn web studio: we redesign websites and build new ones from scratch, and film the redesigns as a series. Flip through the latest episode.",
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
