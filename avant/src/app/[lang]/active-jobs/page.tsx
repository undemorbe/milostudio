import { siteFrom, type LangParams } from "@/i18n/params";
import { ExhibitPage, exhibitMetadata } from "@/views/ExhibitPage";

export const generateMetadata = async ({ params }: LangParams) => exhibitMetadata(await siteFrom(params));

export default async function Page({ params }: LangParams) {
  return <ExhibitPage site={await siteFrom(params)} />;
}
