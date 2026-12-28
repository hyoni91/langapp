"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PING_MS } from "@/lib/studyClock";

type Clock = { kind: "study" | "rest"; until: number };
type State = Clock | { kind: "loading" | "idle" | "error" };

export function useStudySession(studying: boolean) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let sessionId: string | null = null;
    let request: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let disposed = false;

    function hide() {
      clearTimeout(timer);
      request?.abort();
      if (sessionId) {
        const body = new Blob([JSON.stringify({ sessionId })], { type: "application/json" });
        navigator.sendBeacon("/api/study-session/end", body);
        sessionId = null;
      }
      if (!disposed) setState({ kind: "loading" });
    }

    async function sync() {
      clearTimeout(timer);
      request?.abort();
      if (document.hidden || disposed) return;
      request = new AbortController();
      const { signal } = request;
      const sent = performance.now();
      const requestForSync = request;
      const timeout = setTimeout(() => requestForSync.abort(), 10000);
      try {
        const url = "/api/study-session/start" + (studying ? "" : "?resume");
        const response = await fetch(url, { method: "POST", signal });
        if (disposed || signal.aborted) return;
        if (response.status === 401 || response.redirected) {
          if (studying) {
            const next = window.location.pathname === "/lesson" ? "/lesson" : "/audioQuiz";
            router.replace("/login?next=" + encodeURIComponent(next));
          }
          setState({ kind: "idle" });
          return;
        }
        if (!response.ok) throw new Error("Session unavailable");
        const data = await response.json();
        if (disposed || signal.aborted) return;
        sessionId = data.sessionId;
        if (!sessionId && !data.rest) {
          setState({ kind: "idle" });
          return;
        }
        const rest = data.rest > 0;
        const until = sent + (rest ? data.rest : data.remaining);
        setState({ kind: rest ? "rest" : "study", until });
        const delay = Math.max(100, until - performance.now());
        timer = setTimeout(sync, rest ? delay : Math.min(PING_MS, delay));
      } catch {
        if (!disposed && request === requestForSync && !document.hidden) {
          setState({ kind: "error" });
          timer = setTimeout(sync, 5000);
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    function visibility() {
      if (document.hidden) hide();
      else void sync();
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) visibility();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    void sync();
    return () => {
      disposed = true;
      request?.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, [studying, attempt, router]);

  return { state, retry: () => setAttempt(n => n + 1) };
}
