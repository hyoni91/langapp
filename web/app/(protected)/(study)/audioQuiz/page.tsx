//** 音声クイズ（Audio Quiz） */

"use client";

import AudioQuiz from "@/components/learn/AudioQuiz";
import Image from "next/image";

export default function AudioQuizPage() {

  return (
    <main className="min-h-dvh bg-[#00bf63] flex flex-col items-center px-4 sm:px-6 pt-5 pb-20">
      <div className="flex items-center justify-center gap-3 mb-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">
          今日のクイズ
        </h1>
        <Image
          src="/animals/tori.png"
          alt=""
          width={442}
          height={423}
          sizes="(min-width: 768px) 96px, 56px"
          className="pointer-events-none h-auto w-14 md:w-24 select-none"
        />
      </div>

      <div className="w-full max-w-6xl">
        <AudioQuiz />
      </div>
    </main>
  );
}
