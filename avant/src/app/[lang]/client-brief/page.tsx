import { siteFrom, type LangParams } from "@/i18n/params";
import { CommissionPage, commissionMetadata } from "@/views/CommissionPage";

export const generateMetadata = async ({ params }: LangParams) => commissionMetadata(await siteFrom(params));

export default async function Page({ params }: LangParams) {
  return <CommissionPage site={await siteFrom(params)} />;
}
