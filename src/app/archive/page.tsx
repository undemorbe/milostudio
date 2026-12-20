import type { Metadata } from "next";
import { ArchiveTerminal } from "@/components/archive/ArchiveTerminal";
import { BackToDesktop } from "@/components/navigation/BackToDesktop";

export const metadata: Metadata = {
  title: "00_ARCHIVE",
  description: "Restricted. Try looking closer.",
  alternates: { canonical: "/archive" },
  robots: { index: false },
};

export default function ArchivePage() {
  return (
    <main id="main" className="relative z-10 flex min-h-[100svh] flex-col px-4 pb-16 pt-[calc(var(--statusbar-h)+20px)] sm:px-6 lg:px-10">
      <div className="enter">
        <BackToDesktop />
      </div>
      <div className="enter-2 mx-auto my-auto w-full max-w-[560px] py-12">
        <h1 className="sr-only">Restricted archive</h1>
        <ArchiveTerminal />
        <p className="type-label mt-5 text-center text-muted">The cellar doors are padlocked. Somebody has the code.</p>
      </div>
    </main>
  );
}
