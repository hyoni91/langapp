import Link from "next/link";

export default function HomeLink({ showLabel = false }: { showLabel?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={showLabel ? undefined : "ホームに戻る"}
      className={`inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl transition-colors focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        showLabel
          ? "bg-sky-700 px-4 text-white hover:bg-sky-800"
          : "bg-white text-sky-800 hover:bg-sky-100"
      }`}
    >
      <svg
        aria-hidden="true"
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 10 12 2.5 21 10v9a2 2 0 0 1-2 2h-4v-8H9v8H5a2 2 0 0 1-2-2Z" />
      </svg>
      {showLabel && "ホームへ"}
    </Link>
  );
}
