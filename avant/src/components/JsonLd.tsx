/** Structured data for search engines. `json` comes from lib/seo, which escapes it for a script tag. */
export function JsonLd({ json }: { json: string }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
