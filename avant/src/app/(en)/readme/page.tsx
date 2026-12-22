import { getSite } from "@/i18n/site";
import { StatementPage, statementMetadata } from "@/views/StatementPage";

const site = getSite("en");

export const metadata = statementMetadata(site);

export default function Page() {
  return <StatementPage site={site} />;
}
