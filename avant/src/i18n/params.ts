import { notFound } from "next/navigation";
import { isLocale } from "./config";
import { getSite, type Site } from "./site";

/** Props of a page or layout under src/app/[lang]. */
export type LangParams<Extra = unknown> = { params: Promise<{ lang: string } & Extra> };

/** The site in the language of the address. Only the codes in config.ts are built, so anything else is a 404. */
export async function siteFrom(params: LangParams["params"]): Promise<Site> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return getSite(lang);
}
