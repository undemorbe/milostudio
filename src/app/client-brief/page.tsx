import type { Metadata } from "next";
import { ClientBriefForm } from "@/components/forms/ClientBriefForm";
import { BackToDesktop } from "@/components/navigation/BackToDesktop";
import { Dock } from "@/components/navigation/Dock";
import { process } from "@/data/services";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";

export const metadata: Metadata = {
  title: "Client brief",
  description: "Run a business in NYC and need a website, merch or a visual overhaul? Send Milo the basics.",
  alternates: { canonical: "/client-brief" },
};

export default async function ClientBriefPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const initialService = SERVICE_OPTIONS.some((s) => s.id === service) ? (service as ServiceOptionId) : undefined;

  return (
    <>
      <main id="main" className="relative z-10 px-4 pb-24 pt-[calc(var(--statusbar-h)+20px)] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="enter flex flex-wrap items-center justify-between gap-3">
            <BackToDesktop />
            <span className="type-label text-muted">02_CLIENT_BRIEF</span>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div className="enter-2">
              <span className="tag">START A PROJECT</span>
              <h1 className="type-sign mt-5 text-[clamp(52px,9vw,112px)]">Let&apos;s make something good.</h1>
              <p className="mt-5 max-w-[42ch] text-[18px] leading-relaxed text-ink/85">
                Run a business in NYC (or anywhere) and need a website, merch, or visual overhaul? Drop the basics below.
              </p>
              <ol className="mt-10 hidden space-y-5 border-l border-line pl-5 lg:block">
                {process.map((p) => (
                  <li key={p.step}>
                    <span className="type-label text-milo">STEP {p.step}</span>
                    <p className="mt-1 font-semibold">{p.title}</p>
                    <p className="text-[14px] leading-relaxed text-muted">{p.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="enter-3">
              <ClientBriefForm initialService={initialService} />
            </div>
          </div>
        </div>
      </main>
      <Dock />
    </>
  );
}
