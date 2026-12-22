import { getSite } from "@/i18n/site";
import { ArchivePage, archiveMetadata } from "@/views/ArchivePage";

const site = getSite("en");

export const metadata = archiveMetadata(site);

export default function Page() {
  return <ArchivePage site={site} />;
}
