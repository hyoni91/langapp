import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "./firebaseAdmin";
import { cache } from "react";

// APIは401を返し、ページはログイン画面へ移動できるように検証を共通化する。
export const getDecodedSession = cache(async () => {
  const session = (await cookies()).get("session")?.value;
  if (!session) return null;
  try {
    return await adminAuth.verifySessionCookie(session, true);
  } catch {
    return null;
  }
});

export async function getDecodedSessionOrRedirect() {
  return (await getDecodedSession()) ?? redirect("/login");
}
