import Image from "next/image";
import Link from "next/link";

const steps = [
  { title: "写真を登録しよう", text: "ねこの写真を選んで、「ねこ」と「고양이」を入力しよう。", color: "bg-emerald-200" },
  { title: "発音を聞こう", text: "カードを押して、「ねこ」と「고양이」を声に出してみよう。", color: "bg-yellow-200" },
  { title: "クイズに挑戦！", text: "「고양이」と聞こえたら、3枚の中からねこの写真を選ぼう。", color: "bg-rose-200" },
];

export default function GuestHome() {
  return (
    <main lang="ja" className="flex min-h-dvh flex-col items-center justify-center bg-sky-400 px-4 py-8 text-sky-950 md:py-12 [@media(max-height:400px)]:py-4">
      <div className="flex flex-col items-center gap-4 text-center min-[520px]:flex-row-reverse min-[520px]:text-left md:gap-16">
        <div className="relative pr-16 md:pr-20">
          <Image
            src="/animals/neko.png"
            alt="ねこ"
            width={240}
            height={240}
            sizes="(min-width: 768px) 224px, 112px"
            priority
            className="h-28 w-28 -rotate-6 object-contain md:h-56 md:w-56"
          />
          <div className="absolute right-0 top-0 rotate-6 rounded-2xl rounded-bl-sm bg-white px-4 py-2 text-center font-bold shadow-sm md:text-xl">
            ねこ<br /><span lang="ko" className="text-sky-700">고양이</span>
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-black leading-snug md:text-4xl lg:text-5xl">
            世界でたった一つの<br />辞書を作ろう
          </h1>
          <p className="mt-3 text-sm font-bold md:text-lg">親子で写真から学ぶ、日本語と韓国語</p>
          <Link
            href="/login?next=/"
            className="mt-5 inline-flex min-h-14 items-center justify-center gap-4 rounded-full bg-yellow-300 px-8 text-lg font-bold shadow-[0_4px_0_#ca8a04] hover:bg-yellow-200 focus-visible:outline-4 focus-visible:outline-sky-950"
          >
            ログインしてはじめる <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <ol aria-label="使い方" className="mt-9 grid w-full max-w-md gap-3 md:mt-14 md:max-w-5xl md:grid-cols-3 md:gap-5">
        {steps.map(({ title, text, color }, index) => (
          <li key={title} className="flex items-start gap-3 rounded-3xl bg-white p-4 shadow-md md:flex-col md:p-6">
            <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg font-black ${color}`}>{index + 1}</span>
            <div>
              <h2 className="text-lg font-bold md:text-xl">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 md:text-base">{text}</p>
              {index === 0 && (
                <small className="mt-2 block text-xs text-slate-600">※ ねこの写真を登録する場合</small>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-center text-sm leading-6">
        <strong>保護者の方へ</strong><br />
        設定した学習時間が終わると、<br className="sm:hidden" />10分間の休憩に入ります。
      </p>
    </main>
  );
}
