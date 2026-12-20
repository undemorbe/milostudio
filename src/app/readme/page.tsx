import type { Metadata } from "next";
import Link from "next/link";
import { BackToDesktop } from "@/components/navigation/BackToDesktop";
import { Dock } from "@/components/navigation/Dock";
import { siteConfig } from "@/data/site-config";

export const metadata: Metadata = {
  title: "README.txt",
  description: "Milo Visual Lab is a small creative studio in Brooklyn rebuilding the internet's favorite local businesses.",
  alternates: { canonical: "/readme" },
};

export default function ReadmePage() {
  const socialsLive = siteConfig.socials.filter((s) => s.id !== "email" && s.href);
  return (
    <>
      <main id="main" className="relative z-10 px-4 pb-24 pt-[calc(var(--statusbar-h)+20px)] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[760px]">
          <div className="enter">
            <BackToDesktop />
          </div>
          <article className="enter-2 panel mt-8 overflow-hidden">
            <div className="window-bar">
              <span className="type-label text-muted">README.txt</span>
              <span className="type-label text-muted">UTF-8 · LF</span>
            </div>
            <div className="p-5 font-mono text-[15px] leading-[1.75] text-ink/90 sm:p-8">
              <h1 className="type-label text-[13px] text-winter">MILO VISUAL LAB {"//"} BROOKLYN, NY</h1>
              <p className="mt-6">
                We are a small creative studio rebuilding the internet&apos;s favorite local businesses, one website, hoodie and packaging drop at
                a time.
              </p>
              <ul className="mt-6 space-y-2">
                <li>
                  - Watch the process on TikTok / Instagram / YouTube.
                  {socialsLive.length === 0 && <span className="text-muted"> (links coming soon)</span>}
                </li>
                <li>
                  - Vote on active concepts in{" "}
                  <Link href="/active-jobs" className="text-milo underline underline-offset-4">
                    01_ACTIVE_JOBS
                  </Link>
                  .
                </li>
                <li>
                  - Want to work together? Drop a note in{" "}
                  <Link href="/client-brief" className="text-milo underline underline-offset-4">
                    02_CLIENT_BRIEF
                  </Link>
                  .
                </li>
              </ul>
              <hr className="my-8 border-dashed border-line-strong" />
              <h2 className="type-label text-[13px] text-winter">WHO IS MILO</h2>
              <p className="mt-4">
                Milo is 19 and lives in Williamsburg. He notices the things most people walk past: an old sign above a deli, a faded menu, a
                hand-painted window. Each episode he picks one local business and imagines how it could look today, without losing what makes
                it special.
              </p>
              <p className="mt-4">
                Green sweater, cream beanie, a small blue tag on his bag. If you see him on your block, he&apos;s probably taking notes.
              </p>
              <hr className="my-8 border-dashed border-line-strong" />
              <h2 className="type-label text-[13px] text-winter">THE FINE PRINT</h2>
              <p className="mt-4 text-[14px] text-muted">
                Episode concepts are independent and speculative unless we say a business is a client. We don&apos;t imply partnership or
                endorsement, and we don&apos;t publish claims about a business we haven&apos;t checked.
              </p>
            </div>
          </article>
        </div>
      </main>
      <Dock />
    </>
  );
}
