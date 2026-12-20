"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CaseStudy, VoteChoice } from "@/data/cases";
import { sceneActions } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import type { VoteSummary } from "@/lib/votes/types";

type Status =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "submitting"; choice: VoteChoice }
  | { kind: "voted"; choice: VoteChoice | null; fresh: boolean }
  | { kind: "error"; message: string; retry: "load" | VoteChoice }
  | { kind: "unavailable" };

const markerKey = (caseId: string) => `milo-vote:${caseId}`;
const VOTER_KEY = "milo-voter-id";

function readMarker(caseId: string): VoteChoice | null {
  try {
    const v = localStorage.getItem(markerKey(caseId));
    return v === "yes" || v === "skip" ? v : null;
  } catch {
    return null;
  }
}

function voterId(): string | undefined {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VOTER_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

const ERRORS: Record<string, string> = {
  "rate-limited": "Too many votes from this connection. Give it a minute.",
  "storage-unavailable": "The vote box is jammed. Your vote was not counted, try again.",
  "votes-not-configured": "Voting isn't switched on yet.",
};

export function VotePanel({ study }: { study: CaseStudy }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [summary, setSummary] = useState<VoteSummary | null>(null);

  const load = useCallback(async () => {
    setStatus({ kind: "loading" });
    try {
      const res = await fetch(`/api/vote?caseId=${encodeURIComponent(study.id)}`, { cache: "no-store" });
      const data = await res.json();
      if (res.status === 503) return setStatus({ kind: "unavailable" });
      if (!res.ok) throw new Error(data.error);
      setSummary(data.summary);
      const marker = readMarker(study.id);
      setStatus(marker ? { kind: "voted", choice: marker, fresh: false } : { kind: "ready" });
    } catch {
      setStatus({ kind: "error", message: "Couldn't load the vote count.", retry: "load" });
    }
  }, [study.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch of server counts
    void load();
  }, [load]);

  const vote = async (choice: VoteChoice) => {
    setStatus({ kind: "submitting", choice });
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ caseId: study.id, choice, voterId: voterId() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) return setStatus({ kind: "unavailable" });
      if (!res.ok) throw new Error(data.error ?? "unknown");
      setSummary(data.summary);
      try {
        localStorage.setItem(markerKey(study.id), choice);
      } catch {
        /* private mode: server-side duplicate guard still applies */
      }
      const fresh = data.status === "counted";
      setStatus({ kind: "voted", choice: fresh ? choice : readMarker(study.id), fresh });
      if (fresh) {
        playSfx("chime");
        if (choice === "yes") sceneActions.wave();
      }
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setStatus({ kind: "error", message: ERRORS[code] ?? "Something went wrong. Your vote was not counted.", retry: choice });
    }
  };

  const voted = status.kind === "voted";
  const busy = status.kind === "submitting" || status.kind === "loading";

  return (
    <section id="vote" aria-labelledby="vote-title" className="panel scroll-mt-20 overflow-hidden">
      <div className="window-bar">
        <span className="type-label text-muted">VOTE_{study.number.replace("#", "")}.exe</span>
        <span className="tag">LIVE POLL</span>
      </div>
      <div className="p-5 sm:p-7">
        <h2 id="vote-title" className="type-sign text-[clamp(34px,5vw,52px)]">
          {study.votePrompt}
        </h2>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted">
          You&apos;re voting on Milo&apos;s concept, not on the shop. Enough yeses and the concept gets a full build-out in the next episode.
        </p>

        {status.kind === "unavailable" ? (
          <p className="mt-6 rounded-md border border-dashed border-line-strong p-4 text-[14px] text-muted" role="status">
            Voting isn&apos;t switched on yet. Check back after the episode drops.
          </p>
        ) : (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {study.voteOptions.map((o) => {
                const pending = status.kind === "submitting" && status.choice === o.id;
                const mine = voted && status.choice === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={busy || voted}
                    onClick={() => vote(o.id)}
                    className={"btn min-h-[56px] text-[14px] " + (o.id === "yes" ? "btn-primary" : "btn-ghost") + (mine ? " ring-2 ring-winter ring-offset-2 ring-offset-surface" : "")}
                    aria-pressed={mine}
                  >
                    {pending ? "Counting…" : o.label}
                    {mine && <span className="sr-only"> (your vote)</span>}
                  </button>
                );
              })}
            </div>

            <div className="mt-6" aria-live="polite">
              {status.kind === "loading" && <p className="type-label text-muted">Loading votes…</p>}
              {status.kind === "error" && (
                <div className="flex flex-wrap items-center gap-3 rounded-md border border-error/40 bg-error/10 p-3" role="alert">
                  <p className="text-[14px] text-[#ffb4b4]">{status.message}</p>
                  <button
                    type="button"
                    onClick={() => (status.retry === "load" ? load() : vote(status.retry))}
                    className="type-label h-11 rounded-md border border-line-strong px-3 text-ink"
                  >
                    Try again
                  </button>
                </div>
              )}
              {summary && status.kind !== "loading" && (
                <Results summary={summary} reveal={voted} options={study.voteOptions} />
              )}
            </div>

            {voted && (
              <div className="mt-6 rounded-lg border border-milo/50 bg-milo/10 p-4 sm:p-5">
                <p className="type-label text-winter">{status.fresh ? "VOTE COUNTED." : "YOU ALREADY VOTED ON THIS ONE."}</p>
                <p className="mt-1 text-[17px] font-semibold">Want us to redesign your business next?</p>
                <Link href="/client-brief" className="btn btn-primary mt-4">
                  Submit your business
                </Link>
              </div>
            )}
          </>
        )}
        <p className="type-label mt-6 text-muted/80">
          One vote per browser. A lightweight check, not fraud-proof.
        </p>
      </div>
    </section>
  );
}

function Results({ summary, reveal, options }: { summary: VoteSummary; reveal: boolean; options: CaseStudy["voteOptions"] }) {
  if (summary.total === 0) {
    return <p className="type-label text-muted">No votes yet. Be the first.</p>;
  }
  if (!reveal) {
    return (
      <p className="type-label text-muted">
        {summary.total} {summary.total === 1 ? "vote" : "votes"} so far. Results show after you vote.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {options.map((o) => {
        const pct = o.id === "yes" ? summary.yesPct : summary.skipPct;
        const count = summary[o.id];
        return (
          <div key={o.id}>
            <div className="type-label flex justify-between text-ink">
              <span>{o.id === "yes" ? "YES, DROP IT" : "SKIP"}</span>
              <span className="tabular-nums">
                {pct}% · {count}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
              <div className={"h-full rounded-full transition-[width] duration-700 " + (o.id === "yes" ? "bg-milo" : "bg-muted")} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
      <p className="type-label text-muted">
        {summary.total} total {summary.total === 1 ? "vote" : "votes"}
      </p>
    </div>
  );
}
