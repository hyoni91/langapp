//** 今日の単語（Vocabulary of the Day）*/

"use client";

import LearningCard from "@/components/learn/LearningCard";
import Image from "next/image";



export default function LessonsPage() {

  return (
    <main className="min-h-dvh bg-orange-200 flex flex-col items-center px-4 sm:px-6 pt-5 pb-20">
      <div className="flex items-center justify-center gap-3 mb-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">
          今日の単語
        </h1>
        <Image
          src="/animals/neko.png"
          alt=""
          width={459}
          height={436}
          sizes="(min-width: 768px) 96px, 56px"
          className="pointer-events-none h-auto w-14 md:w-24 select-none"
        />
      </div>

      <div className="w-full max-w-6xl">
        <LearningCard />
      </div>
    </main>
  );
}
