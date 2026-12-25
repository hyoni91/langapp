"use client";
import { AudioQuizOption, AudioQuizQuestion } from "@/types/lesson";
import { useEffect, useRef, useState } from "react";

type Quiz = { question: AudioQuizQuestion; options: AudioQuizOption[] };

async function fetchQuiz(signal: AbortSignal): Promise<Quiz> {
  const res = await fetch("/api/quiz", { cache: "no-store", signal });
  if (!res.ok) throw new Error("Quiz unavailable");
  const quiz: Quiz = await res.json();
  for (const option of quiz.options) {
    if (option.imageUrl.trim()) new Image().src = option.imageUrl;
  }
  return quiz;
}

async function recordAnswer(wordId: string) {
  const res = await fetch("/api/study-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wordId, action: "learn" }),
  });
  if (!res.ok) throw new Error("Could not save answer");
}

export default function AudioQuiz() {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const correctedWord = quiz?.question;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isCorrect = selectedId === correctedWord?.id;
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const saved = useRef(false);

  async function loadQuestion(answerId?: string) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setFailed(false);
    // 正解表示中に次の問題と画像を取得。画面を離れても学習記録の保存は続ける。
    const save = answerId && !saved.current
      ? recordAnswer(answerId).then(() => { saved.current = true; })
      : Promise.resolve();
    const [next, result] = await Promise.allSettled([
      fetchQuiz(controller.signal),
      save,
      answerId ? new Promise(resolve => setTimeout(resolve, 1000)) : Promise.resolve(),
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
  }

  useEffect(() => {
    void loadQuestion();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, []);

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
