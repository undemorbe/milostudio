import { siteFrom, type LangParams } from "@/i18n/params";
import { StatementPage, statementMetadata } from "@/views/StatementPage";

export const generateMetadata = async ({ params }: LangParams) => statementMetadata(await siteFrom(params));

export default async function Page({ params }: LangParams) {
  return <StatementPage site={await siteFrom(params)} />;
}
