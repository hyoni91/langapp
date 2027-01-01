"use client";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Quiz } from "@/lib/quizBuffer";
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
  const isCorrect = selectedId === correctedWord?.id;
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

  function selectOption(id: string) {
    if (request.current || failed) return;
    setSelectedId(id);
    if (id === correctedWord?.id) void loadQuestion(id);
  }

  return (
    <div className="relative w-full max-w-6xl">
      {failed && (
        <button className="rounded-xl bg-white p-3" onClick={() => loadQuestion(selectedId ?? undefined)}>
          通信できませんでした。もう一度ためす
        </button>
      )}
      {correctedWord && (
        <div className="mb-6">
          <p className="text-white text-lg mb-4 text-left drop-shadow-md">
            よく聞いて正しい絵を選んでみよう！<br />
            <span className="text-yellow-800 font-bold">
              問題： {correctedWord.ko} / {correctedWord.jp}
            </span>
          </p>
          <button
            onClick={playAudio}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md shadow-md cursor-pointer"
          >
            🔈 発音
          </button>
        </div>
      )}

      {/* ✅ 이미지 영역 확장 */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {quiz?.options.map((option) => (
          <div
            key={option.id}
            onClick={() => selectOption(option.id)}
            className={`
              rounded-3xl border-4 border-dashed shadow-lg overflow-hidden cursor-pointer transition-transform hover:scale-105
              ${
                selectedId === option.id
                  ? isCorrect
                    ? "border-green-500 bg-green-100"
                    : "border-red-500 bg-red-100"
                  : "border-white bg-white/80"
              }
            `}
          >
            {/* 🔹 여기 변경됨: aspect-[4/3] */}
            <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
              <img
                src={option.imageUrl}
                alt="option"
                className="object-cover w-full h-full"
              />
            </div>
          </div>
        ))}
      </div>

      {selectedId && (
        <div className="mt-4 text-xl font-bold text-center">
          {isCorrect ? (
            <span className="text-green-800">✅ 正解！</span>
          ) : (
            <span className="text-red-700">❌ 残念！</span>
          )}
        </div>
      )}
    </div>
  );
}
