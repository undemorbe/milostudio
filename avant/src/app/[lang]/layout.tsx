import { TRANSLATED_LOCALES } from "@/i18n/config";
import { siteFrom, type LangParams } from "@/i18n/params";
import { RootShell, shellMetadata, shellViewport } from "@/views/RootShell";

export const viewport = shellViewport;
export const dynamicParams = false;

export const generateStaticParams = () => TRANSLATED_LOCALES.map((lang) => ({ lang }));

export const generateMetadata = async ({ params }: LangParams) => shellMetadata(await siteFrom(params));

export default async function TranslatedLayout({ children, params }: LangParams & Readonly<{ children: React.ReactNode }>) {
  return <RootShell site={await siteFrom(params)}>{children}</RootShell>;
}
