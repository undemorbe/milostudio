"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import { CommissionForm } from "./CommissionForm";

function Inner() {
  const params = useSearchParams();
  const service = params.get("service");
  const initialService = SERVICE_OPTIONS.some((o) => o.id === service) ? (service as ServiceOptionId) : undefined;
  return <CommissionForm initialService={initialService} initialSeries={params.get("series") === "1"} />;
}

/** Reads `?service=` and `?series=` on the client so the page itself stays statically exportable. */
export function CommissionFormFromQuery() {
  return (
    <Suspense fallback={<CommissionForm />}>
      <Inner />
    </Suspense>
  );
}
