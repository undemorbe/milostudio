import { getSite } from "@/i18n/site";
import { HomePage, homeMetadata } from "@/views/HomePage";

const site = getSite("en");

export const metadata = homeMetadata(site);

export default function Page() {
  return <HomePage site={site} />;
}
