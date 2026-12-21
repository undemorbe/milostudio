import Link from "next/link";

export function BackToDesktop() {
  return (
    <Link href="/" className="btn btn-ghost h-11 min-h-11 px-4 text-[12px]">
      <span aria-hidden>←</span> BACK TO THE STREET
    </Link>
  );
}
