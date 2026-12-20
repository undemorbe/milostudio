import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="relative z-10 flex min-h-[100svh] items-center px-4 pt-[var(--statusbar-h)] sm:px-10">
      <div className="panel max-w-[520px] p-6 sm:p-8">
        <span className="tag" data-tone="muted">
          404
        </span>
        <h1 className="type-sign mt-5 text-[56px]">Wrong block.</h1>
        <p className="mt-3 text-ink/80">This file isn&apos;t on Milo&apos;s desktop. Maybe it moved, maybe it never existed.</p>
        <Link href="/" className="btn btn-primary mt-6">
          Back to desktop
        </Link>
      </div>
    </main>
  );
}
