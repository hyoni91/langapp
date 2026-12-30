const protectedPages = new Set(["/dashboard", "/profile", "/post", "/lesson", "/audioQuiz"]);

export function canReturnTo(current: string, previous?: string) {
  if (!previous || current === previous) return false;
  if (previous === "/") return true;
  if (current === "/login") return false;
  if (current === "/register") return previous === "/login";
  return protectedPages.has(previous);
}
