"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import type { Ui } from "@/i18n/types";
import { SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";
import { CommissionForm } from "./CommissionForm";

type Props = { locale: Locale; copy: Ui["form"] };

const noSubscription = () => () => {};

function Inner(props: Props) {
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
      {...props}
      key={inBrowser ? "browser" : "server"}
      keepDraft={inBrowser}
      initialService={initialService}
      initialSeries={params.get("series") === "1"}
    />
  );
}

/** Reads `?service=` and `?series=` on the client so the page itself stays statically exportable. */
export function CommissionFormFromQuery(props: Props) {
  return (
    <Suspense fallback={<CommissionForm {...props} />}>
      <Inner {...props} />
    </Suspense>
  );
}
