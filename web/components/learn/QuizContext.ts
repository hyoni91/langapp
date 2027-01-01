"use client";

import { createContext } from "react";
import type { createQuizBuffer } from "@/lib/quizBuffer";

export const QuizContext = createContext<ReturnType<typeof createQuizBuffer> | null>(null);
