import type { Metadata } from "next";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { CommissionForm } from "@/components/forms/CommissionForm";
import { getArtwork } from "@/data/art";
import { process } from "@/data/services";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import s from "./commission.module.css";

export const metadata: Metadata = {
  title: "Commission",
  description: "Run a business in NYC and need a website, merch or a visual overhaul? Send Milo the basics.",
  alternates: { canonical: "/client-brief" },
};

export default async function CommissionPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const initialService = SERVICE_OPTIONS.some((o) => o.id === service) ? (service as ServiceOptionId) : undefined;
  const popova = getArtwork("painterly-architectonic");

  return (
    <main id="main" className={s.page}>
      <div className={s.intro}>
        <p className="label">Commission · about two minutes</p>
        <h1 className={s.title}>
          <span className={`${s.lets} display`}>Let&apos;s make</span>
          <span className={`${s.something} display`}>something good.</span>
        </h1>
        <p className={s.lede}>Run a business in NYC (or anywhere) and need a website, merch, or a visual overhaul? Drop the basics below.</p>

        <figure className={s.art}>
          <Painting art={popova} sizes="(min-width: 1024px) 26vw, 56vw" shape="frame" eager />
          <WallLabel art={popova}>Popova went from paintings like this to printed cotton for a factory. Good work leaves the frame.</WallLabel>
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
          <span>Commission Nº02</span>
          <span>Milo Visual Lab · Brooklyn, NY</span>
        </p>
        <CommissionForm initialService={initialService} />
      </div>
    </main>
  );
}
