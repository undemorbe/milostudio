import type { Metadata } from "next";
import { examples } from "@/data/examples";
import { siteFrom, type LangParams } from "@/i18n/params";
import { ExamplePage, exampleMetadata } from "@/views/ExamplePage";

type Props = LangParams<{ slug: string }>;

export const dynamicParams = false;

export const generateStaticParams = () => examples.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return exampleMetadata(await siteFrom(params), (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ExamplePage site={await siteFrom(params)} slug={(await params).slug} />;
}
