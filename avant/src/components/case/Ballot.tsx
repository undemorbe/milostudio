"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CaseStudy, VoteChoice } from "@/data/cases";
import type { VoteSummary } from "@/lib/votes/types";
import s from "./Ballot.module.css";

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
  "storage-unavailable": "The ballot box is jammed. Your vote was not counted, try again.",
  "votes-not-configured": "Voting isn't switched on yet.",
};

type Loaded = { status: Status; summary: VoteSummary | null };

/** 503: storage isn't configured. 404 and 405: static hosting, no API behind the page. Either way there is nothing to retry. */
const isSwitchedOff = (res: Response) => [404, 405, 503].includes(res.status);

/** Reads the current tally; never throws, failures come back as a status. */
async function loadCounts(caseId: string): Promise<Loaded> {
  try {
    const res = await fetch(`/api/vote?caseId=${encodeURIComponent(caseId)}`, { cache: "no-store" });
    if (isSwitchedOff(res)) return { status: { kind: "unavailable" }, summary: null };
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    const marker = readMarker(caseId);
    return { status: marker ? { kind: "voted", choice: marker, fresh: false } : { kind: "ready" }, summary: data.summary };
  } catch {
    return { status: { kind: "error", message: "Couldn't load the vote count.", retry: "load" }, summary: null };
  }
}

/** The case vote, same API and rules as the main site, set as a ballot on a Klein-blue wall. */
export function Ballot({ study }: { study: CaseStudy }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [summary, setSummary] = useState<VoteSummary | null>(null);

  // A failed reload keeps the last known tally on screen.
  const apply = useCallback((loaded: Loaded) => {
    if (loaded.summary) setSummary(loaded.summary);
    setStatus(loaded.status);
  }, []);

  // Status starts as "loading", so the first fetch needs no synchronous state change.
  useEffect(() => {
    let live = true;
    void loadCounts(study.id).then((loaded) => {
      if (live) apply(loaded);
    });
    return () => {
      live = false;
    };
  }, [study.id, apply]);

  const reload = () => {
    setStatus({ kind: "loading" });
    void loadCounts(study.id).then(apply);
  };

  const vote = async (choice: VoteChoice) => {
    setStatus({ kind: "submitting", choice });
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ caseId: study.id, choice, voterId: voterId() }),
      });
      if (isSwitchedOff(res)) return setStatus({ kind: "unavailable" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "unknown");
      setSummary(data.summary);
      try {
        localStorage.setItem(markerKey(study.id), choice);
      } catch {
        /* private mode: server-side duplicate guard still applies */
      }
      const fresh = data.status === "counted";
      setStatus({ kind: "voted", choice: fresh ? choice : readMarker(study.id), fresh });
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setStatus({ kind: "error", message: ERRORS[code] ?? "Something went wrong. Your vote was not counted.", retry: choice });
    }
  };

  const voted = status.kind === "voted";
  const busy = status.kind === "submitting" || status.kind === "loading";

  return (
    <section id="vote" aria-labelledby="vote-title" className={s.ballot}>
      <p className="label">Ballot · Episode {study.number.replace("#", "")}</p>
      <h2 id="vote-title" className={`${s.title} display`}>
        {study.votePrompt}
      </h2>
      <p className={s.note}>
        You&apos;re voting on Milo&apos;s concept, not on the shop. Enough yeses and the concept gets a full build-out in the next episode.
      </p>

      {status.kind === "unavailable" ? (
        <p className={s.box} role="status">
          Voting isn&apos;t switched on yet. Check back after the episode drops.
        </p>
      ) : (
        <>
          <div className={s.choices}>
            {study.voteOptions.map((o) => {
              const pending = status.kind === "submitting" && status.choice === o.id;
              const mine = voted && status.choice === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={busy || voted}
                  onClick={() => vote(o.id)}
                  className="btn"
                  data-tone={o.id === "yes" ? "red" : "line"}
                  data-mine={mine || undefined}
                  aria-pressed={mine}
                >
                  {pending ? "Counting…" : o.label}
                  {mine && <span className="sr-only"> (your vote)</span>}
                </button>
              );
            })}
          </div>

          <div className={s.results} aria-live="polite">
            {status.kind === "loading" && <p className="label">Loading votes…</p>}
            {status.kind === "error" && (
              <div className={s.box} role="alert">
                <p>{status.message}</p>
                <button type="button" className="btn" data-tone="line" onClick={() => (status.retry === "load" ? reload() : vote(status.retry))}>
                  Try again
                </button>
              </div>
            )}
            {summary && status.kind !== "loading" && <Results summary={summary} reveal={voted} options={study.voteOptions} />}
          </div>

          {voted && (
            <div className={s.after}>
              <p className="label">{status.fresh ? "Vote counted." : "You already voted on this one."}</p>
              <p className={s.afterLine}>Want your business redesigned next?</p>
              <Link href="/client-brief" className="btn" data-tone="red">
                Submit your business
              </Link>
            </div>
          )}
        </>
      )}
      <p className={`${s.fine} label`}>One vote per browser. A lightweight check, not fraud-proof.</p>
    </section>
  );
}

function Results({ summary, reveal, options }: { summary: VoteSummary; reveal: boolean; options: CaseStudy["voteOptions"] }) {
  if (summary.total === 0) return <p className="label">No votes yet. Be the first.</p>;
  if (!reveal) {
    return (
      <p className="label">
        {summary.total} {summary.total === 1 ? "vote" : "votes"} so far. Results show after you vote.
      </p>
    );
  }
  return (
    <div className={s.bars}>
      {options.map((o) => {
        const pct = o.id === "yes" ? summary.yesPct : summary.skipPct;
        return (
          <div key={o.id}>
            <div className={`${s.barHead} label`}>
              <span>{o.id === "yes" ? "Yes, drop it" : "Skip"}</span>
              <span>
                {pct}% · {summary[o.id]}
              </span>
            </div>
            <div className={s.track}>
              <div className={s.fill} data-choice={o.id} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
      <p className="label">
        {summary.total} total {summary.total === 1 ? "vote" : "votes"}
      </p>
    </div>
  );
}
