import { syncStudy } from "@/lib/studySession";
/** 오늘의 단어 10개 들고오기*/

import { getDecodedSessionOrRedirect } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { LearningListData } from "@/types/lesson";
import { NextResponse } from "next/server";

export async function GET(request: Request) {

    try{
        //user
        const decoded = await getDecodedSessionOrRedirect();
        if(!decoded){
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        
        const user = await prisma.user.findUnique({
             where: { firebaseUid : decoded.uid },
             select: { id: true }
        });
        
        if (!user) return NextResponse.json({ message: "no user" }, { status: 401 });

        if ((await syncStudy(user.id, "check")).rest > 0) {
            return NextResponse.json({ error: "休憩中です" }, { status: 403 });
        }

        // tag 정보 url로 받기
        const { searchParams } = new URL(request.url);
        const tag = searchParams.get("tag");

        // 学習済みIDをアプリに転送せず、DB側で除外してから10件に絞る。
        const todayWords = await prisma.word.findMany({
            where: {
                userId: user.id,
                status: "published",
                ...(tag ? { tags: { some: { name: tag } } } : {}),
                studyEvent: {
                    none: { userId: user.id, action: { in: ["learn", "quiz_end"] } },
                },
            },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            take: 10,
            select: {
                id: true, jaSurface: true, koSurface: true, status: true,
                image: { select: { id: true, imageUrl: true } },
                tags: { select: { name: true } },
            },
        });

        if(todayWords.length === 0){
            return NextResponse.json([], { status : 200});
        }


        //가공용 타입으로 전환 
        const dto: LearningListData = todayWords.map((w) => ({
         id: w.id,
         ko: w.koSurface,
         ja: w.jaSurface,
         imgUrl: w.image?.imageUrl ?? "https://via.placeholder.com/300x200?text=No+Image",
         tags: w.tags.map((t) => t.name), // Tag 객체 배열 → string[]
         status: w.status,
         imgId : w.image?.id as string // 이미지 확인용 
         })
        );

        return NextResponse.json(dto);

    } catch(error){
        console.log(error)
        return NextResponse.json({error: "server error"}, {status : 500})
    }
}
