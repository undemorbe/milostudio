import type { Metadata } from "next";
import Link from "next/link";
import { CaseTabs } from "@/components/cases/CaseTabs";
import { VotePanel } from "@/components/cases/VotePanel";
import { BackToDesktop } from "@/components/navigation/BackToDesktop";
import { Dock } from "@/components/navigation/Dock";
import { getActiveCase } from "@/data/cases";

const study = getActiveCase();

export const metadata: Metadata = {
  title: study.share.title,
  description: study.share.description,
  alternates: { canonical: "/active-jobs" },
  openGraph: { title: study.share.title, description: study.share.description, url: "/active-jobs" },
  twitter: { card: "summary_large_image", title: study.share.title, description: study.share.description },
};

export default function ActiveJobsPage() {
  return (
    <>
      <main id="main" className="relative z-10 px-4 pb-24 pt-[calc(var(--statusbar-h)+20px)] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="enter flex flex-wrap items-center justify-between gap-3">
            <BackToDesktop />
            <span className="type-label text-muted">01_ACTIVE_JOBS / {study.id}</span>
          </div>

          {/* Header */}
          <header className="enter-2 mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag">EPISODE {study.number}</span>
                <span className="tag" data-tone="muted">
                  {study.status}
                </span>
              </div>
              <p className="type-label mt-6 text-winter">
                {study.business} · {study.neighborhood}
              </p>
              <h1 className="type-sign mt-3 text-[clamp(52px,9vw,120px)]">{study.title}</h1>
            </div>
            <div>
              <p className="text-[17px] leading-relaxed text-ink/85">{study.summary}</p>
              <p className="mt-4 rounded-md border border-dashed border-line-strong p-3 text-[13px] leading-relaxed text-muted">
                <strong className="type-label mb-1 block text-ink">DISCLOSURE</strong>
                {study.disclosure}
              </p>
            </div>
          </header>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1.45fr_1fr]">
            {/* Before / after */}
            <section aria-labelledby="concept-title" className="enter-3 panel overflow-hidden">
              <div className="window-bar">
                <span className="type-label text-muted">CONCEPT_{study.number.replace("#", "")}.fig</span>
                <span className="type-label text-muted">BEFORE / AFTER</span>
              </div>
              <div className="p-4 sm:p-6">
                <h2 id="concept-title" className="sr-only">
                  The concept
                </h2>
                <CaseTabs categories={study.categories} />
              </div>
            </section>

            <div className="space-y-8">
              <VotePanel study={study} />

              {/* Palette */}
              <section aria-labelledby="palette-title" className="panel p-5 sm:p-7">
                <h2 id="palette-title" className="type-label text-winter">
                  PALETTE
                </h2>
                <ul className="mt-4 grid grid-cols-5 gap-2">
                  {study.palette.map((p) => (
                    <li key={p.hex}>
                      <span className="block aspect-square rounded-md border border-white/10" style={{ background: p.hex }} />
                      <span className="mt-2 block text-[12px] leading-tight">{p.name}</span>
                      <span className="type-label block text-[10px] text-muted">{p.hex}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          {/* Design decisions */}
          <section aria-labelledby="why-title" className="mt-12 panel p-5 sm:p-8">
            <h2 id="why-title" className="type-sign text-[clamp(36px,5vw,56px)]">
              Why it looks like this
            </h2>
            <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
              {study.decisions.map((d, i) => (
                <div key={d.title} className="border-t border-line pt-5">
                  <span className="type-label text-milo">0{i + 1}</span>
                  <h3 className="mt-2 text-[20px] font-semibold">{d.title}</h3>
                  <p className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-ink/80">{d.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12 flex flex-col items-start justify-between gap-5 rounded-xl border border-milo/40 bg-milo/10 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="type-label text-winter">YOUR SHOP COULD BE {`#0${Number(study.number.replace("#", "")) + 1}`}</p>
              <p className="mt-2 max-w-[46ch] text-[18px] font-semibold leading-snug">Same care, your block. Website, merch or a full identity refresh.</p>
            </div>
            <Link href="/client-brief" className="btn btn-primary shrink-0">
              Submit your business
            </Link>
          </section>
        </div>
      </main>
      <Dock />
    </>
  );
}
