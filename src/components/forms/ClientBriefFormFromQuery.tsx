"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import { ClientBriefForm } from "./ClientBriefForm";

function Inner() {
  const service = useSearchParams().get("service");
  const initialService = SERVICE_OPTIONS.some((o) => o.id === service) ? (service as ServiceOptionId) : undefined;
  return <ClientBriefForm initialService={initialService} />;
}

/** Reads `?service=` on the client so the page itself stays statically exportable. */
export function ClientBriefFormFromQuery() {
  return (
    <Suspense fallback={<ClientBriefForm />}>
      <Inner />
    </Suspense>
  );
}
