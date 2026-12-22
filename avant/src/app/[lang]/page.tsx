import { siteFrom, type LangParams } from "@/i18n/params";
import { HomePage, homeMetadata } from "@/views/HomePage";

export const generateMetadata = async ({ params }: LangParams) => homeMetadata(await siteFrom(params));

export default async function Page({ params }: LangParams) {
  return <HomePage site={await siteFrom(params)} />;
}
