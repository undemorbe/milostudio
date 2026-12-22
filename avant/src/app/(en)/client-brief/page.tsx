import { getSite } from "@/i18n/site";
import { CommissionPage, commissionMetadata } from "@/views/CommissionPage";

const site = getSite("en");

export const metadata = commissionMetadata(site);

export default function Page() {
  return <CommissionPage site={site} />;
}
