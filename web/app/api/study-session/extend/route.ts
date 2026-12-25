// 休憩時間は固定。旧クライアントからも終了時刻を変更させない。
export async function POST() {
  return new Response(null, { status: 410 });
}
