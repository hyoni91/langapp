"use client";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Quiz } from "@/lib/quizBuffer";
import QuizChoices from "./QuizChoices";
import { QuizContext } from "./QuizContext";

const FEEDBACK_MS = 650;

async function recordAnswer(wordId: string) {
  const res = await fetch("/api/study-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wordId, action: "learn" }),
  });
  if (!res.ok || res.redirected) throw new Error("Could not save answer");
}

export default function AudioQuiz() {
  const buffer = useContext(QuizContext);
  if (!buffer) throw new Error("QuizContext is required");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const correctedWord = quiz?.question;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const saved = useRef(false);

  const loadQuestion = useCallback(async (answerId?: string) => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setFailed(false);
    // 正解表示と保存の両方が完了するまで問題を切り替えない。
    const save = answerId && !saved.current
      ? recordAnswer(answerId).then(() => { saved.current = true; })
      : Promise.resolve();
    const [next, result] = await Promise.allSettled([
      buffer.take(controller.signal),
      save,
      answerId ? new Promise(resolve => setTimeout(resolve, FEEDBACK_MS)) : Promise.resolve(),
    ]);
    if (controller.signal.aborted) return;
    request.current = null;
    if (next.status === "rejected" || result.status === "rejected") {
      setFailed(true);
      return;
    }
    saved.current = false;
    setQuiz(next.value);
    setSelectedId(null);
  }, [buffer]);

  useEffect(() => {
    void loadQuestion();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [loadQuestion]);

  useEffect(() => {
    if (!quiz) return;
    buffer.preload(true);
    return buffer.clear;
  }, [quiz, buffer]);

  // 음성 재생 (일→한)
  const playAudio = () => {
    if (!correctedWord) return;
    window.speechSynthesis.cancel();

    const koUtter = new SpeechSynthesisUtterance(correctedWord.ko);
    koUtter.lang = "ko-KR";
    koUtter.rate = 0.5;

    const jpUtter = new SpeechSynthesisUtterance(correctedWord.jp);
    jpUtter.lang = "ja-JP";
    jpUtter.rate = 0.5;

    koUtter.onend = () => {
      window.speechSynthesis.speak(jpUtter);
    };

    window.speechSynthesis.speak(koUtter);
  };

  function selectOption(id: string | null) {
    if (request.current || failed) return;
    setSelectedId(id);
    if (id === correctedWord?.id) void loadQuestion(id);
  }

  return (
    <div className="relative w-full max-w-6xl [@media(max-height:560px)_and_(orientation:landscape)]:grid [@media(max-height:560px)_and_(orientation:landscape)]:grid-cols-[2fr_3fr] [@media(max-height:560px)_and_(orientation:landscape)]:items-center">
      {failed && (
        <button className="col-span-full rounded-xl bg-white p-3" onClick={() => loadQuestion(selectedId ?? undefined)}>
          通信できませんでした。もう一度ためす
        </button>
      )}
      {correctedWord && (
        <div className="mb-2 text-center">
          <p className="text-emerald-950 text-base sm:text-lg mb-2 break-words">
            聞いて、正しい絵を選ぼう！<br />
            <span className="text-xl text-emerald-950 font-bold">
              問題： {correctedWord.ko} / {correctedWord.jp}
            </span>
          </p>
          <button
            onClick={playAudio}
            className="min-h-11 px-5 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-md shadow-md cursor-pointer"
          >
            🔈 発音
          </button>
        </div>
      )}

      {quiz && <QuizChoices quiz={quiz} selectedId={selectedId} onSelect={selectOption} />}
    </div>
  );
}
