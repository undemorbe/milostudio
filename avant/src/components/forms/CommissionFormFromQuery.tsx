"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import { CommissionForm } from "./CommissionForm";

const noSubscription = () => () => {};

function Inner() {
  // The stored draft exists only in the browser, so the first client render repeats the server's empty form.
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const params = useSearchParams();
  const service = params.get("service");
  const initialService = SERVICE_OPTIONS.some((o) => o.id === service) ? (service as ServiceOptionId) : undefined;
  return (
    <CommissionForm
      key={inBrowser ? "browser" : "server"}
      keepDraft={inBrowser}
      initialService={initialService}
      initialSeries={params.get("series") === "1"}
    />
  );
}

/** Reads `?service=` and `?series=` on the client so the page itself stays statically exportable. */
export function CommissionFormFromQuery() {
  return (
    <Suspense fallback={<CommissionForm />}>
      <Inner />
    </Suspense>
  );
}
