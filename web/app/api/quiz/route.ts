import { syncStudy } from "@/lib/studySession";
/** Quiz 문제용 타입 (듣고 선택하기) */

import { getDecodedSessionOrRedirect } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function GET() {

    try {
    const decoded = await getDecodedSessionOrRedirect();

    if (!decoded) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [study, options] = await Promise.all([
        syncStudy(decoded.uid, "check"),
        // 画像を結合する前に3件に絞る。正解の位置は別に選び、並び順から推測できないようにする。
        prisma.$queryRaw<{
            id: string;
            koSurface: string;
            jaSurface: string;
            imageUrl: string | null;
        }[]>`
            SELECT w.id, w."koSurface", w."jaSurface", i."imageUrl"
            FROM (
                SELECT id, "koSurface", "jaSurface", "imageId", "userId"
                FROM "Word"
                WHERE "userId" = (SELECT id FROM "User" WHERE "firebaseUid" = ${decoded.uid})
                  AND status = 'published'
                ORDER BY random()
                LIMIT 3
            ) w
            LEFT JOIN "Image" i ON i.id = w."imageId" AND i."userId" = w."userId"
        `,
    ]);
    if (!study) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (study.clock.rest > 0) {
        return NextResponse.json({ error: "休憩中です" }, { status: 403 });
    }

    if (options.length < 3) {
        return NextResponse.json({ error: "Not enough words for quiz" }, { status: 400 });
    }
    const correctWord = options[Math.floor(Math.random() * options.length)];

    // 가공 후 반환
    const res = {
        question: {
            id: correctWord.id,
            ko: correctWord.koSurface,
            jp: correctWord.jaSurface,
            lang: correctWord.jaSurface ? "ja" : "ko",
        },
        options: options.map(word => ({
            id: word.id,
            imageUrl: word.imageUrl ?? " ",
        })),
    };

    return NextResponse.json(res, { status: 200 });


    }catch (error) {
        console.error("Error generating quiz:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }

}