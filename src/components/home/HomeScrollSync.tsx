"use client";

import { useEffect } from "react";
import { sceneActions } from "@/lib/scene-store";

/** Feeds home-page scroll progress to the camera (read per frame, no re-renders). */
export function HomeScrollSync() {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      sceneActions.setScroll(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      sceneActions.setScroll(0);
    };
  }, []);
  return null;
}
