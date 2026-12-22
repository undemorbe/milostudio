import type { Metadata } from "next";
import { examples } from "@/data/examples";
import { getSite } from "@/i18n/site";
import { ExamplePage, exampleMetadata } from "@/views/ExamplePage";

type Props = { params: Promise<{ slug: string }> };

const site = getSite("en");

export const dynamicParams = false;

export const generateStaticParams = () => examples.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return exampleMetadata(site, (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ExamplePage site={site} slug={(await params).slug} />;
}
