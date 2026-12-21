"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { finds, getFind } from "@/data/finds";
import { FIND_COUNT, getInteractable } from "@/game/world";
import { exploreActions, getExploreUi, isBlockComplete, useExplore } from "@/lib/explore-store";
import { sceneActions } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { Joystick } from "./Joystick";

const COMPLETE = "complete";

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/** Keyboard: WASD / arrows to walk, Shift to run, E / Enter / Space to use, Esc to stop. WASD also starts walking. */
function useWalkKeys() {
  useEffect(() => {
    const down = new Set<string>();
    const sync = (shift: boolean) => {
      const x = (down.has("d") || down.has("arrowright") ? 1 : 0) - (down.has("a") || down.has("arrowleft") ? 1 : 0);
      const z = (down.has("s") || down.has("arrowdown") ? 1 : 0) - (down.has("w") || down.has("arrowup") ? 1 : 0);
      exploreActions.setKeys({ x, z, run: shift });
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const k = e.key.toLowerCase();
      const ui = getExploreUi();
      const wasd = ["w", "a", "s", "d"].includes(k);
      const arrow = k.startsWith("arrow");
      if (!ui.active) {
        if (!wasd) return; // arrows keep scrolling the page until walking starts
        exploreActions.enter();
      }
      if (ui.card) return;
      if (wasd || arrow) {
        e.preventDefault();
        down.add(k);
        sync(e.shiftKey);
        return;
      }
      if (k === "shift") sync(true);
      if ((k === "e" || k === "enter" || k === " ") && ui.nearby) {
        // Let a focused button handle its own Enter/Space.
        if ((k === "enter" || k === " ") && (e.target as HTMLElement)?.tagName === "BUTTON") return;
        e.preventDefault();
        exploreActions.use(ui.nearby);
      }
      if (k === "escape") exploreActions.exit();
    };
    const onUp = (e: KeyboardEvent) => {
      down.delete(e.key.toLowerCase());
      sync(e.shiftKey);
    };
    const clear = () => {
      down.clear();
      exploreActions.setKeys({ x: 0, z: 0 });
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
    };
  }, []);
}

/** Performs whatever Milo was asked to use: doors lead to pages, finds open a card. */
function useInteractions() {
  const router = useRouter();
  const trigger = useExplore((s) => s.trigger);
  useEffect(() => {
    if (!trigger) return;
    exploreActions.consumeTrigger(trigger.nonce);
    const spot = getInteractable(trigger.id);
    if (!spot) return;
    if (spot.kind === "door" && spot.href) {
      playSfx(spot.id === "cellar" ? "deny" : "open");
      exploreActions.exit();
      router.push(spot.href);
      return;
    }
    playSfx(spot.id === "cat" ? "meow" : "chime");
    sceneActions.wave();
    exploreActions.markFound(spot.id);
    exploreActions.openCard(spot.id);
  }, [trigger, router]);
}

function FindCard({ id, onClose }: { id: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const found = useExplore((s) => s.found);
  const find = getFind(id);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);

  const complete = id === COMPLETE;
  const title = complete ? "You walked the whole block" : find?.title;
  const body = complete
    ? "Every shop on a block has details like these. Milo's job is to find yours and turn them into a site, merch and signs people remember."
    : find?.body;
  const cta = complete ? { label: "Tell Milo about your shop", href: "/client-brief" } : find?.cta;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center p-4 pb-[calc(24px+env(safe-area-inset-bottom))]" role="presentation" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="find-title"
        className="placard enter pointer-events-auto w-full max-w-[420px] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="type-label text-placard-muted">
          {complete ? "THE BLOCK · DONE" : `FOUND ${found.length} / ${FIND_COUNT}`}
        </p>
        <h2 id="find-title" className="type-sign mt-3 text-[38px] text-placard-ink">
          {title}
        </h2>
        <p className="mt-3 text-[16px] leading-relaxed text-placard-ink/85">{body}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {cta && (
            <Link href={cta.href} className="btn btn-primary" onClick={() => exploreActions.exit()}>
              {cta.label}
            </Link>
          )}
          <button type="button" data-autofocus className="btn btn-paper" onClick={onClose}>
            Keep walking
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Walk mode overlay for the home page. The page content steps aside, the camera drops in behind Milo,
 * and the block becomes something to explore. Everything here is also reachable from the folders.
 */
export function ExploreHUD() {
  const active = useExplore((s) => s.active);
  const nearby = useExplore((s) => s.nearby);
  const found = useExplore((s) => s.found);
  const card = useExplore((s) => s.card);
  const moved = useExplore((s) => s.moved);
  const [touch, setTouch] = useState(false);
  useWalkKeys();
  useInteractions();

  useEffect(() => {
    exploreActions.loadFound();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- input capability probe is client-only
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    return () => exploreActions.exit();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (active) {
      root.dataset.walking = "on";
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    } else delete root.dataset.walking;
    return () => {
      delete root.dataset.walking;
    };
  }, [active]);

  const spot = nearby ? getInteractable(nearby) : null;
  const closeCard = () => {
    const done = isBlockComplete(getExploreUi().found) && card !== COMPLETE && !getExploreUi().found.includes(COMPLETE);
    if (done) {
      exploreActions.markFound(COMPLETE);
      exploreActions.openCard(COMPLETE);
      playSfx("send");
      return;
    }
    exploreActions.openCard(null);
  };
  const foundCount = found.filter((f) => f !== COMPLETE).length;

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-label="Walk mode">
      {/* Top: leave + progress */}
      <div className="absolute left-4 right-4 top-[calc(var(--statusbar-h)+12px)] flex items-start justify-between gap-3 sm:left-6 sm:right-6">
        <button type="button" className="btn btn-paper pointer-events-auto whitespace-nowrap px-4" onClick={() => exploreActions.exit()}>
          ← <span className="sm:hidden">Back</span>
          <span className="hidden sm:inline">Back to the page</span> <kbd className="kbd ml-1 hidden sm:inline-flex">Esc</kbd>
        </button>
        <div className="placard pointer-events-auto flex items-center gap-3 px-3 py-2" aria-label={`Finds: ${foundCount} of ${FIND_COUNT}`}>
          <span className="type-label text-placard-muted">FINDS</span>
          <span className="flex gap-1" aria-hidden>
            {finds.map((f) => (
              <span key={f.id} className={"h-2.5 w-2.5 rounded-full border border-placard-ink/40 " + (found.includes(f.id) ? "bg-milo" : "")} />
            ))}
          </span>
          <span className="type-label tabular-nums text-placard-ink">
            {foundCount}/{FIND_COUNT}
          </span>
        </div>
      </div>

      {/* Controls hint until the first step */}
      {!moved && !touch && (
        <p className="type-label placard absolute left-1/2 top-[28%] -translate-x-1/2 px-4 py-3 text-center text-placard-ink">
          <kbd className="kbd">W</kbd> <kbd className="kbd">A</kbd> <kbd className="kbd">S</kbd> <kbd className="kbd">D</kbd> to walk · <kbd className="kbd">Shift</kbd> to run ·
          click the street to go there
        </p>
      )}
      {!moved && touch && <p className="type-label placard absolute left-1/2 top-[28%] -translate-x-1/2 px-4 py-3 text-center text-placard-ink">Drag the pad to walk, or tap the street</p>}

      {/* What's in front of Milo */}
      <div aria-live="polite" className={"absolute bottom-[calc(20px+env(safe-area-inset-bottom))] " + (touch ? "right-4" : "left-1/2 -translate-x-1/2")}>
        {spot && !card && (
          <button type="button" className="placard enter pointer-events-auto flex items-center gap-3 px-4 py-3 text-left" onClick={() => exploreActions.use(spot.id)}>
            {!touch && <kbd className="kbd">E</kbd>}
            <span>
              <span className="type-label block text-placard-muted">{spot.label}</span>
              <span className="block text-[17px] font-semibold text-placard-ink">{spot.verb} →</span>
            </span>
          </button>
        )}
      </div>

      {touch && <Joystick />}
      {card && <FindCard id={card} onClose={closeCard} />}
    </div>
  );
}

/** The "start walking" button used in the hero. */
export function WalkButton({ className = "" }: { className?: string }) {
  const found = useExplore((s) => s.found.filter((f) => f !== COMPLETE).length);
  return (
    <button
      type="button"
      className={"btn btn-primary " + className}
      onClick={() => {
        playSfx("open");
        exploreActions.enter();
      }}
    >
      {found > 0 ? `Keep walking · ${found}/${FIND_COUNT} found` : "Walk the block as Milo"}
    </button>
  );
}
