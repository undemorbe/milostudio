import { getSite } from "@/i18n/site";
import { ExhibitPage, exhibitMetadata } from "@/views/ExhibitPage";

const site = getSite("en");

export const metadata = exhibitMetadata(site);

export default function Page() {
  return <ExhibitPage site={site} />;
}
