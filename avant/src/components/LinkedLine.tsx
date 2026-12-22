import Link from "next/link";
import { splitLink } from "@/i18n/text";

/** A sentence whose [bracketed] words are the link. */
export function LinkedLine({ text, href }: { text: string; href: string }) {
  const [before, link, after] = splitLink(text);
  return (
    <>
      {before}
      <Link href={href}>{link}</Link>
      {after}
    </>
  );
}
