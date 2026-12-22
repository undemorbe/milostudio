import { siteFrom, type LangParams } from "@/i18n/params";
import { ArchivePage, archiveMetadata } from "@/views/ArchivePage";

export const generateMetadata = async ({ params }: LangParams) => archiveMetadata(await siteFrom(params));

export default async function Page({ params }: LangParams) {
  return <ArchivePage site={await siteFrom(params)} />;
}
