//** 音声クイズ（Audio Quiz） */

"use client";

import AudioQuiz from "@/components/learn/AudioQuiz";
import Image from "next/image";

export default function AudioQuizPage() {

  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-[#00bf63] flex flex-col items-center justify-center px-4 sm:px-6 pt-3 pb-16 [@media(max-height:560px)]:pt-1">
      <div className="flex items-center justify-center gap-3 mb-2 [@media(max-height:560px)_and_(orientation:landscape)]:hidden">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">
          今日のクイズ
        </h1>
        <Image
          src="/animals/tori.png"
          alt=""
          width={442}
          height={423}
          sizes="(min-width: 768px) 96px, 56px"
          className="pointer-events-none h-auto w-12 md:w-20 select-none"
        />
      </div>

      <div className="w-full max-w-6xl">
        <AudioQuiz />
      </div>
    </main>
  );
}
