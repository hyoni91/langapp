import { NextRequest, NextResponse } from "next/server";

// タイマーが子画面の描画を待たせる前に、未ログインの利用者を案内する。
// Cookieの有効性は保護レイアウトと学習セッションAPIで検証する。
export function middleware(request: NextRequest) {
  if (request.cookies.get("session")?.value) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/audioQuiz", "/lesson"] };
