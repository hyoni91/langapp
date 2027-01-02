"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Quiz } from "@/lib/quizBuffer";
import styles from "./QuizChoices.module.css";

type Props = {
  quiz: Quiz;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export default function QuizChoices({ quiz, selectedId, onSelect }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const dragged = useRef(false);
  const correct = selectedId === quiz.question.id;

  useLayoutEffect(() => {
    track.current?.scrollTo({ left: 0 });
    setIndex(0);
  }, [quiz]);

  function moveTo(position: number) {
    const row = track.current;
    const card = row?.children[position] as HTMLButtonElement | undefined;
    if (!row || !card || row.scrollWidth <= row.clientWidth) return;
    setIndex(position);
    row.scrollTo({ left: card.offsetLeft + (card.offsetWidth - row.clientWidth) / 2 });
  }

  return (
    <div className="grid min-w-0 grid-cols-1">
      <div
        ref={track}
        className={styles.track}
        onScroll={({ currentTarget: row }) => {
          const range = row.scrollWidth - row.clientWidth;
          if (range > 0) {
            const ratio = Math.max(0, Math.min(1, row.scrollLeft / range));
            const position = Math.round(ratio * (quiz.options.length - 1));
            setIndex(position);
            if (selectedId && !correct && quiz.options[position]?.id !== selectedId) onSelect(null);
          }
        }}
        onPointerDown={event => {
          startX.current = event.clientX;
          dragged.current = false;
        }}
        onPointerMove={event => {
          if (startX.current !== null && Math.abs(event.clientX - startX.current) > 8) {
            dragged.current = true;
          }
        }}
        onPointerUp={() => { startX.current = null; }}
        onPointerCancel={() => {
          startX.current = null;
          dragged.current = true;
        }}
      >
        {quiz.options.map((option, i) => (
          <button
            key={option.id}
            type="button"
            aria-label={`絵 ${i + 1}`}
            onClick={event => {
              if (correct || (event.detail > 0 && dragged.current)) return;
              moveTo(i);
              onSelect(option.id);
            }}
            className={`${styles.card} rounded-3xl border-4 bg-white shadow-md focus-visible:outline-4 focus-visible:outline-sky-900 ${
              selectedId !== option.id ? "border-white" : correct ? "border-green-900" : "border-red-600"
            }`}
          >
            <img src={option.imageUrl} draggable={false} alt="" className="h-full w-full object-contain" />
          </button>
        ))}
      </div>

      <button type="button" aria-label="前の絵" disabled={index === 0 || correct}
        onClick={() => moveTo(index - 1)} className={styles.arrow}>←</button>
      <button type="button" aria-label="次の絵" disabled={index === quiz.options.length - 1 || correct}
        onClick={() => moveTo(index + 1)} className={styles.arrow}>→</button>
      <div className={styles.controls}>
        <div role="status" aria-atomic="true" className="text-center font-bold">
          {selectedId ? (
            <span className={`rounded-full bg-white px-4 py-2 text-xl ${correct ? "text-green-800" : "text-red-700"}`}>
              {correct ? "✅ 正解！" : "❌ 残念！"}
            </span>
          ) : (
            <span className={styles.hint}>{index + 1}/{quiz.options.length}</span>
          )}
        </div>
      </div>
    </div>
  );
}
