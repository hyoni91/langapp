"use client";

import { QuizContext } from "@/components/learn/QuizContext";
import { createQuizBuffer } from "@/lib/quizBuffer";
import BackButton from "@/components/ui/BackButton";
import HomeLink from "@/components/ui/HomeLink";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useStudySession } from "@/hooks/useStudySession";

export default function StudyTimer({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const studying = path === "/lesson" || path === "/audioQuiz";
  const { state, retry } = useStudySession(studying);
  const [buffer] = useState(createQuizBuffer);
  const [now, setNow] = useState(0);
  const until = "until" in state ? state.until : 0;

  // 初回の時間確認と問題取得を並行する。表示は学習可能と確認してから。
  useEffect(() => {
    if (path !== "/audioQuiz" || state.kind === "rest" || state.kind === "error") {
      buffer.clear();
    } else if (!document.hidden && (state.kind === "loading" || state.kind === "idle")) {
      buffer.preload();
    }
  }, [buffer, path, state.kind]);

  useEffect(() => {
    function clearHidden() {
      if (document.hidden) buffer.clear();
    }
    document.addEventListener("visibilitychange", clearHidden);
    return () => {
      buffer.clear();
      document.removeEventListener("visibilitychange", clearHidden);
    };
  }, [buffer]);

  useEffect(() => {
    if (!until) return;
    // 次に表示秒数が変わる時刻に合わせる。同期と時間切れの判定は従来の期限を使う。
    let id: ReturnType<typeof setTimeout>;
    function tick() {
      const current = performance.now();
      setNow(current);
      const left = until - current;
      if (left > 0) id = setTimeout(tick, Math.ceil(left % 1000 || 1000));
    }
    tick();
    return () => clearTimeout(id);
  }, [until]);

  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  const time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const resting = state.kind === "rest";
  if (studying && (state.kind !== "study" || !seconds)) {
    return (
      <main className="min-h-dvh grid place-content-center gap-5 text-center p-6">
        {resting ? (
          <>
            <h1 className="text-3xl font-bold">10分 やすもう</h1>
            <p className="text-xl">あと <span role="timer">{time}</span></p>
          </>
        ) : state.kind === "error" ? (
          <button className="min-h-12 rounded-xl bg-white px-5" onClick={retry}>
            時間を確認できません。もう一度ためす
          </button>
        ) : <p>時間を確認中…</p>}
        <nav aria-label="ページ移動" className="flex flex-wrap justify-center gap-3">
          <BackButton />
          <HomeLink showLabel />
        </nav>
      </main>
    );
  }
  return (
    <>
      <QuizContext.Provider value={buffer}>{children}</QuizContext.Provider>
      {until > 0 && (
        <div role="timer" className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-40 rounded-full bg-black/80 text-white px-4 py-2 tabular-nums">
          {resting ? "休けい あと" : "のこり"} {time}
        </div>
      )}
    </>
  );
}
