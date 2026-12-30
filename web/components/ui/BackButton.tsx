"use client";

import { useRouter } from "next/navigation";
import { canReturnTo } from "@/lib/backNavigation";

type BrowserNavigation = {
  currentEntry: { index: number } | null;
  entries(): { url: string | null }[];
};

function previousPage() {
  const navigation = (window as Window & { navigation?: BrowserNavigation }).navigation;
  if (!navigation) return history.state?.appPreviousPath;

  const index = navigation.currentEntry?.index ?? 0;
  const url = navigation.entries()[index - 1]?.url;
  if (!url) return;
  const previous = new URL(url);
  if (previous.origin === location.origin) return previous.pathname;
}

export default function BackButton() {
  const router = useRouter();

  function goBack() {
    if (canReturnTo(location.pathname, previousPage())) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="inline-flex min-h-12 items-center justify-center gap-1 rounded-xl bg-white px-3 font-bold text-sky-800 transition-colors hover:bg-sky-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
    >
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12H4m7-7-7 7 7 7" />
      </svg>
      戻る
    </button>
  );
}
