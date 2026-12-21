import Link from "next/link";
import { CaseVisualView } from "@/components/cases/CaseVisual";
import { ExploreHUD, WalkButton } from "@/components/explore/ExploreHUD";
import { HomeScrollSync } from "@/components/home/HomeScrollSync";
import { Dock } from "@/components/navigation/Dock";
import { FolderCard } from "@/components/navigation/FolderCard";
import { getActiveCase } from "@/data/cases";
import { folders } from "@/data/navigation";
import { process, services } from "@/data/services";
import { siteConfig } from "@/data/site-config";

export default function HomePage() {
  const episode = getActiveCase();
  const website = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];

  return (
    <>
      <HomeScrollSync />
      <ExploreHUD />
      {/* The world sits behind; empty areas pass pointer events through to the 3D hotspots. */}
      <main id="main" className="pointer-events-none relative z-10">
        {/* Hero: an exhibit placard laid on the model, the street fills the screen above it */}
        <section className="relative flex min-h-[100svh] flex-col justify-end gap-6 px-4 pb-6 pt-[calc(var(--statusbar-h)+28px)] sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pb-10">
          <div className="placard placard-pin enter pointer-events-auto w-full max-w-[460px] p-5 sm:p-7">
            <p className="type-label text-placard-muted">
              Exhibit 01 · One block in {siteConfig.location}, built by hand
            </p>
            <h1 className="type-sign mt-3 text-[clamp(44px,5.6vw,84px)] text-placard-ink">
              Small ideas.
              <br />
              Big city.
            </h1>
            <p className="mt-3 max-w-[36ch] text-[15px] leading-[1.5] text-placard-ink/85 sm:mt-4 sm:text-[16px]">
              {siteConfig.supportingLine} Made in Brooklyn by Milo, 19, one shop at a time.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:gap-3">
              <WalkButton />
              <Link href="/active-jobs" className="btn btn-ink">
                See the Shelsky&apos;s case
              </Link>
            </div>
            <p className="type-label mt-4 text-placard-muted pointer-coarse:hidden">
              Walk with <kbd className="kbd">W</kbd> <kbd className="kbd">A</kbd> <kbd className="kbd">S</kbd> <kbd className="kbd">D</kbd> · six things to find ·{" "}
              <Link href="/client-brief" className="text-placard-ink underline underline-offset-4">
                or just brief Milo
              </Link>
            </p>
          </div>

          <nav aria-label="Studio folders" className="enter-2 pointer-events-auto hidden w-full grid-cols-2 gap-2 lg:grid lg:w-[min(560px,42vw)]">
            {folders.map((f) => (
              <FolderCard key={f.id} item={f} />
            ))}
          </nav>
        </section>

        {/* Phones and tablets: the folders sit just under the first screen, so the model gets the whole view */}
        <nav aria-label="Studio folders" className="pointer-events-auto grid grid-cols-1 gap-2 px-4 pt-2 sm:grid-cols-2 sm:px-6 lg:hidden">
          {folders.map((f) => (
            <FolderCard key={f.id} item={f} />
          ))}
        </nav>

        {/* Services as a deli price board */}
        <section aria-labelledby="menu-title" className="px-4 py-20 sm:px-6 lg:px-10">
          <div className="pointer-events-auto panel max-w-[760px] overflow-hidden">
            <div className="window-bar">
              <span className="type-label text-muted">03_THE_COUNTER.txt</span>
              <span className="tag" data-tone="warm">
                PRICED PER SHOP
              </span>
            </div>
            <div className="p-5 sm:p-8">
              <h2 id="menu-title" className="type-sign text-[clamp(40px,7vw,72px)]">
                What&apos;s on the counter
              </h2>
              <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-muted">
                Three things, done properly, for the shops that make a block feel like a neighborhood. Pick one or all three.
              </p>
              <ul className="mt-8 divide-y divide-dashed divide-line-strong border-y border-dashed border-line-strong">
                {services.map((s) => (
                  <li key={s.id} className="grid gap-3 py-6 sm:grid-cols-[88px_1fr]">
                    <span className="type-label pt-1 text-winter">{s.code}</span>
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="type-sign text-[30px] sm:text-[36px]">{s.title}</h3>
                        <span aria-hidden className="mb-2 hidden flex-1 border-b border-dotted border-line-strong sm:block" />
                        <Link href={`/client-brief?service=${s.id}`} className="type-label shrink-0 text-milo underline-offset-4 hover:underline">
                          Ask Milo →
                        </Link>
                      </div>
                      <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink/80">{s.body}</p>
                      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                        {s.deliverables.map((d) => (
                          <li key={d} className="type-label text-muted">
                            + {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Current episode */}
        <section aria-labelledby="episode-title" className="px-4 py-20 sm:px-6 lg:px-10">
          <div className="pointer-events-auto panel grid max-w-[1000px] overflow-hidden md:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col justify-between gap-8 p-5 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag">EPISODE {episode.number}</span>
                  <span className="type-label text-muted">{episode.status}</span>
                </div>
                <h2 id="episode-title" className="type-sign mt-5 text-[clamp(40px,6vw,64px)]">
                  {episode.business}
                </h2>
                <p className="type-label mt-2 text-winter">{episode.neighborhood}</p>
                <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink/85">{episode.summary}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/active-jobs" className="btn btn-primary">
                  View case
                </Link>
                <Link href="/active-jobs#vote" className="btn btn-ghost">
                  Vote on this concept
                </Link>
              </div>
            </div>
            <div className="relative min-h-[380px] border-t border-line bg-[#0f1115] md:border-l md:border-t-0">
              <CaseVisualView visual={website.after} compact />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-title" className="px-4 py-20 sm:px-6 lg:px-10">
          <div className="pointer-events-auto panel max-w-[1000px] p-5 sm:p-8">
            <h2 id="how-title" className="type-sign text-[clamp(40px,6vw,64px)]">
              How a project goes
            </h2>
            <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {process.map((p) => (
                <li key={p.step} className="bg-surface p-5">
                  <span className="type-label text-milo">STEP {p.step}</span>
                  <h3 className="mt-3 text-[18px] font-semibold">{p.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{p.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col items-start gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[44ch] text-[16px] leading-relaxed text-ink/85">
                Run a shop in NYC, or anywhere, and something feels tired? Tell Milo about it. It takes two minutes.
              </p>
              <Link href="/client-brief" className="btn btn-primary shrink-0">
                Send brief →
              </Link>
            </div>
          </div>
        </section>

        {/* Leaves room at the end of the walk so the studio window is in view */}
        <div aria-hidden className="h-[30vh]" />
      </main>
      <Dock />
    </>
  );
}
