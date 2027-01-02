import { getDecodedSession } from "@/lib/authServer";
import GuestHome from "./GuestHome";
import Link from "next/link";
import Image from "next/image";
import styles from "./home.module.css";


export default async function Home() {
  if (!(await getDecodedSession())) return <GuestHome />;

  return (
    <main className={`${styles.home} min-h-dvh bg-sky-400 flex flex-col items-center justify-center text-center pt-5 pb-20 [@media(max-height:450px)]:pt-2`}>
      <div className="flex w-full items-center justify-center gap-1 min-[560px]:gap-2 px-3 min-[560px]:mb-6 [@media(max-height:450px)]:mb-2 sm:gap-6 lg:mb-10">
        <Image
          src="/animals/kuma.png"
          alt=""
          width={451}
          height={418}
          sizes="(min-width: 768px) 112px, 14vw"
          className="pointer-events-none h-auto w-[12vw] min-[560px]:w-[14vw] max-w-28 select-none"
        />
        <div className="min-w-0 text-black">
          <h1 className="text-[clamp(1rem,5.5vw,3rem)] font-bold leading-tight">
            世界でたった一つの
          </h1>
          <h2 className="text-[clamp(1rem,5vw,2.25rem)] leading-tight">
            辞書を作ろう
          </h2>
        </div>
        <Image
          src="/animals/usagi.png"
          alt=""
          width={466}
          height={462}
          sizes="(min-width: 768px) 112px, 14vw"
          className="pointer-events-none h-auto w-[12vw] min-[560px]:w-[14vw] max-w-28 select-none"
        />
      </div>

      {/* 카드 영역 */}
      <section
        className={`${styles.menu}
          grid w-full
          max-w-6xl
          grid-cols-1 min-[560px]:grid-cols-3
          gap-4 lg:gap-6
          min-[560px]:px-4 lg:px-6
          [--card-py:1rem]
          min-[560px]:[--card-py:1.5rem] sm:[--card-py:2.5rem] lg:[--card-py:5rem]
          [@media(max-height:450px)]:[--card-py:1rem]
          z-10
        `}
      >
        {/* 今日の単語 */}
        <Link href="/lesson">
          <div
            className="
              bg-purple-500 text-white 
              rounded-3xl border-4 border-dashed border-white 
              flex flex-col justify-center items-center
              h-full py-[var(--card-py)] text-2xl min-[560px]:text-[clamp(1rem,3vw,1.875rem)] font-bold shadow-xl
              hover:scale-105 transition-transform cursor-pointer
            "
          >
            今日の単語
          </div>
        </Link>

        {/* クイズ */}
        <Link href="/audioQuiz">
          <div
            className="
              bg-yellow-300 text-yellow-950
              rounded-3xl border-4 border-dashed border-white 
              flex flex-col justify-center items-center
              h-full py-[var(--card-py)] text-2xl min-[560px]:text-[clamp(1rem,3vw,1.875rem)] font-bold shadow-xl
              hover:scale-105 transition-transform cursor-pointer
            "
          >
            クイズ
          </div>
        </Link>

        {/* ダッシュボード */}
        <Link href="/dashboard">
          <div
            className="
              bg-red-500 text-white 
              rounded-3xl border-4 border-dashed border-white 
              flex flex-col justify-center items-center
              h-full py-[var(--card-py)] text-2xl min-[560px]:text-[clamp(1rem,3vw,1.875rem)] font-bold shadow-xl
              hover:scale-105 transition-transform cursor-pointer
            "
          >
            ダッシュボード
          </div>
        </Link>
      </section>

      {/* ポストページへのリンク */}
      <section className="min-[560px]:mt-6 [@media(max-height:450px)]:mt-2 lg:mt-10 z-10">
        <Link
          href="/post"
          className="
            relative
            inline-flex items-center
            px-8 py-3 rounded-full
            border-2 border-transparent
            group
          "
        >
          {/* 실제 테두리 */}
          <span
            className="
              pointer-events-none
              absolute inset-0 rounded-full
              border-2 border-dashed border-black
              transition-all duration-300
              group-hover:border-4
            "
          />

          <span className="relative z-10">
            単語登録はこちら
          </span>
        </Link>
      </section>
    </main>
  );
}
