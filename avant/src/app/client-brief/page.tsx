import type { Metadata } from "next";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { CommissionForm } from "@/components/forms/CommissionForm";
import { getArtwork } from "@/data/art";
import { process } from "@/data/offer";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import s from "./commission.module.css";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Website redesign or a new site from scratch. Two minutes on the brief, then questions and a fixed quote.",
  alternates: { canonical: "/client-brief" },
};

export default async function CommissionPage({ searchParams }: { searchParams: Promise<{ service?: string; series?: string }> }) {
  const { service, series } = await searchParams;
  const initialService = SERVICE_OPTIONS.some((o) => o.id === service) ? (service as ServiceOptionId) : undefined;
  const popova = getArtwork("painterly-architectonic");

  return (
    <main id="main" className={s.page}>
      <div className={s.intro}>
        <p className="label">Start a project · about two minutes</p>
        <h1 className={s.title}>
          <span className={`${s.lets} display`}>Let&apos;s make</span>
          <span className={`${s.something} display`}>something good.</span>
        </h1>
        <p className={s.lede}>
          A redesign or a new site from scratch: tell us what you have, or don&apos;t. You get questions back, then a fixed quote.
        </p>

        <figure className={s.art}>
          <Painting art={popova} sizes="(min-width: 1024px) 26vw, 56vw" shape="frame" eager />
          <WallLabel art={popova}>Popova went from paintings like this to designing for factory production. Design is done when it ships.</WallLabel>
        </figure>

        <ol className={s.steps}>
          {process.map((p) => (
            <li key={p.step}>
              <span className="label">Step {p.step}</span>
              <p className={s.stepTitle}>{p.title}</p>
              <p className={s.stepBody}>{p.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.contract}>
        <p className={`${s.contractHead} label`}>
          <span>Project brief</span>
          <span>Milo Visual Lab · Brooklyn, NY</span>
        </p>
        <CommissionForm initialService={initialService} initialSeries={series === "1"} />
      </div>
    </main>
  );
}
