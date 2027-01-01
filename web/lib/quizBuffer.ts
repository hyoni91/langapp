import type { AudioQuizOption, AudioQuizQuestion } from "@/types/lesson";

export type Quiz = { question: AudioQuizQuestion; options: AudioQuizOption[] };

async function fetchQuiz(signal: AbortSignal, background: boolean): Promise<Quiz> {
  const res = await fetch("/api/quiz", { cache: "no-store", signal });
  if (!res.ok || res.redirected) throw new Error("Quiz unavailable");
  const quiz: Quiz = await res.json();
  if (!signal.aborted) {
    for (const option of quiz.options) {
      if (!option.imageUrl.trim()) continue;
      const image = new Image();
      if (background) image.fetchPriority = "low";
      image.src = option.imageUrl;
    }
  }
  return quiz;
}

// 画面ごとに1問だけ保持する。先読みが失敗した場合は回答時に再取得する。
export function createQuizBuffer() {
  let pending: { controller: AbortController; result: Promise<Quiz | null> } | null = null;

  function preload(background = false) {
    if (pending) return;
    const controller = new AbortController();
    const result = fetchQuiz(controller.signal, background).catch(() => null);
    pending = { controller, result };
  }

  async function take(signal: AbortSignal) {
    const entry = pending;
    pending = null;
    if (!entry) return fetchQuiz(signal, false);
    const abort = () => entry.controller.abort();
    signal.addEventListener("abort", abort, { once: true });
    try {
      const quiz = await entry.result;
      signal.throwIfAborted();
      return quiz ?? fetchQuiz(signal, false);
    } finally {
      signal.removeEventListener("abort", abort);
    }
  }

  function clear() {
    pending?.controller.abort();
    pending = null;
  }

  return { preload, take, clear };
}
