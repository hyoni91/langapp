"use client";

export const dynamic = "force-dynamic";

import { auth } from "@/lib/firebaseClient";
import {
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const sp = useSearchParams(); 
  const router = useRouter();
  const next = sp.get("next") || "/dashboard"; // デフォルト遷移先

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const issueSession = async () => {
  const idToken = await auth.currentUser?.getIdToken(true);
  if (!idToken) throw new Error("ID token not found");

  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ idToken }),
  });

  console.log("session status:", res.status);

  const text = await res.text();
  console.log("session response:", text);

  if (!res.ok) {
    throw new Error("Failed to issue session.");
  }
};

  const loginWithGoogle = async () => {
    setLoading(true);
    setErr(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      await issueSession();
      router.replace(next);
    } catch (e: unknown) {
      console.error(e);
      setErr("Googleでログインできませんでした。もう一度お試しください。");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100dvh-4rem)] flex items-center justify-center bg-sky-50 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow">
        <h1 className="text-xl font-bold mb-4">🗣️ Language App</h1>

        {/* Google */}
        <button
          onClick={loginWithGoogle}
          disabled={loading}
          className="w-full rounded-lg bg-black text-white px-4 py-2 min-h-11"
        >
          {loading ? "ログイン中..." : "Googleでログイン"}
        </button>

        {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
      </div>
    </main>
  );
}
