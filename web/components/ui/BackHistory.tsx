"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Navigation API 非対応端末では、このタブでのアプリ内遷移だけを履歴に記録する。
export default function BackHistory() {
  const path = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if ("navigation" in window) return;
    function onPopState() {
      // ブラウザの戻る・進むでは復元した履歴を上書きしない。
      last.current = null;
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if ("navigation" in window) return;
    if (last.current && last.current !== path) {
      history.replaceState({ ...history.state, appPreviousPath: last.current }, "");
    }
    last.current = path;
  }, [path]);

  return null;
}
