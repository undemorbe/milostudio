import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Decisions } from "@/components/case/Decisions";
import { Diptych } from "@/components/case/Diptych";
import { PaletteChips } from "@/components/case/PaletteChips";
import { exampleDisclosure, exampleHref, examples, getExample, nextExample, type Example } from "@/data/examples";
import s from "./work.module.css";

type ExamplePageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return examples.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ExamplePageProps): Promise<Metadata> {
  const example = getExample((await params).slug);
  if (!example) return {};
  const title = `${example.business}: a redesign concept`;
  const description = `An independent ${example.kind} concept. ${example.summary}`;
  const url = exampleHref(example);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export default async function ExamplePage({ params }: ExamplePageProps) {
  const example = getExample((await params).slug);
  if (!example) notFound();
  const next = nextExample(example.slug);

  return (
    <main id="main" className={s.page}>
      <header className={s.head}>
        <div className={s.headText}>
          <p className="label">Redesign example · {example.kind} · independent concept</p>
          <h1 className={`${s.title} display`}>{example.title}</h1>
          <p className={`${s.where} caption`}>
            {example.business}. {example.about}.
          </p>
        </div>
        <div>
          <p className={s.summary}>{example.summary}</p>
          <aside className={s.disclosure} aria-label="Disclosure">
            <p className="label">Wall text · disclosure</p>
            <p>{exampleDisclosure(example)}</p>
          </aside>
        </div>
      </header>

      <section className={s.concept} aria-labelledby="concept-title">
        <h2 id="concept-title" className="sr-only">
          The concept
        </h2>
        <Diptych category={{ label: example.business, before: example.before, after: example.after }} adaptive />
      </section>

      <div className={s.notes}>
        <Observed example={example} />
        <section aria-labelledby="changes-title">
          <h2 id="changes-title" className="label">
            What we changed
          </h2>
          <ul className={s.changes}>
            {example.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>

      <Decisions decisions={example.decisions} />

      <div className={s.making}>
        <section aria-labelledby="stack-title">
          <h2 id="stack-title" className="label">
            How we&apos;d build it
          </h2>
          <ul className={s.tools}>
            {example.stack.tools.map((t) => (
              <li key={t} className="display">
                {t}
              </li>
            ))}
          </ul>
          <p className={s.stackBody}>{example.stack.body}</p>
        </section>
        <PaletteChips id="palette-title" palette={example.palette} />
      </div>

      <section className={s.next} aria-labelledby="next-title">
        <p className="label">Your turn</p>
        <h2 id="next-title" className={`${s.nextTitle} display`}>
          Ask us, for a change.
        </h2>
        <p className={s.nextBody}>
          Send your {example.kind} and what bothers you about it. You get questions back, then a fixed quote.
        </p>
        <div className={s.nextActions}>
          <Link href={`/client-brief?service=${example.kind === "app" ? "app" : "redesign"}`} className="btn" data-tone="red">
            {example.kind === "app" ? "Start an app" : "Start a redesign"}
          </Link>
          <Link href={exampleHref(next)} className="btn" data-tone="line">
            Next: {next.business}
          </Link>
        </div>
      </section>
    </main>
  );
}

function Observed({ example: { observed, source } }: { example: Example }) {
  return (
    <section aria-labelledby="observed-title">
      <h2 id="observed-title" className="label">
        What we saw
      </h2>
      <ul className={s.observed}>
        {observed.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <p className={s.source}>
        Source:{" "}
        <a href={source.url} target="_blank" rel="noopener noreferrer">
          {source.label}
        </a>
        , seen <time dateTime={source.seen}>{longDate.format(new Date(source.seen))}</time>. It may have changed since.
      </p>
    </section>
  );
}
