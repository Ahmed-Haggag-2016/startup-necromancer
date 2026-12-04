"use client";

import { useEffect, useRef, useState } from "react";
import { Brain, CheckCircle2, SkipForward, XCircle } from "lucide-react";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_GHOST, BTN_GREEN } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { PILLAR_LABELS } from "@/lib/game/xp";
import type { QuizQuestion, QuizRecord } from "@/lib/game/types";

export interface KnowledgeCheckProps {
  readonly questions: readonly QuizQuestion[];
  readonly records: readonly QuizRecord[];
  readonly onAnswer: (quizId: string, choice: number) => void;
  readonly onSkip: () => void;
}

/** Optional guided-mode quiz shown under the month report. Radio group with arrow keys. */
export function KnowledgeCheck({ questions, records, onAnswer, onSkip }: KnowledgeCheckProps) {
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [picked, setPicked] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const current =
    questions.find((q) => q.id === revealedId) ??
    questions.find((q) => !records.some((r) => r.id === q.id));
  const record = current ? records.find((r) => r.id === current.id) : undefined;

  useEffect(() => {
    headingRef.current?.focus();
  }, [current?.id]);

  if (!current) return null;

  const total = questions.length;
  const number = questions.indexOf(current) + 1;

  const move = (to: number): void => {
    const n = current.options.length;
    const next = (to + n) % n;
    setPicked(next);
    radios.current[next]?.focus();
  };

  const onKey = (e: React.KeyboardEvent): void => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      move(picked + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(picked - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const submit = (): void => {
    if (record) return;
    playSfx("uiClick");
    setRevealedId(current.id);
    onAnswer(current.id, picked);
  };

  const hasMore = questions.some((q) => q.id !== current.id && !records.some((r) => r.id === q.id));

  return (
    <Tablet className="space-y-3" aria-label="Knowledge check">
      <h3 ref={headingRef} tabIndex={-1} className="flex items-center gap-2 font-display text-xl text-amber-200 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
        <Brain size={18} aria-hidden /> Knowledge Check {number} of {total}
        <span className="text-xs font-normal text-stone-400">({PILLAR_LABELS[current.pillar]}, +{current.xp} Business IQ if correct)</span>
      </h3>
      <p id="quiz-question" className="text-sm text-stone-100">{current.question}</p>
      <div role="radiogroup" aria-labelledby="quiz-question" className="space-y-2" onKeyDown={record ? undefined : onKey}>
        {current.options.map((opt, i) => {
          const chosen = record ? record.choice === i : picked === i;
          const isRight = record && i === current.correctIndex;
          return (
            <button
              key={opt}
              ref={(el) => { radios.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={chosen}
              tabIndex={record ? -1 : picked === i ? 0 : -1}
              disabled={record !== undefined}
              onClick={() => setPicked(i)}
              className={`flex w-full items-center gap-2 rounded border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isRight ? "border-emerald-500 bg-emerald-950/60 text-emerald-100" : chosen ? "border-amber-500 bg-amber-950/40 text-amber-100" : "border-stone-600 bg-stone-900 text-stone-200"
              }`}
            >
              <span aria-hidden className={`h-3 w-3 shrink-0 rounded-full border ${chosen ? "bg-amber-400" : ""} border-stone-400`} />
              {opt}
            </button>
          );
        })}
      </div>
      {record ? (
        <div role="status" className="space-y-2 text-sm">
          <p className={`flex items-center gap-2 font-semibold ${record.correct ? "text-emerald-300" : "text-red-300"}`}>
            {record.correct ? <CheckCircle2 size={16} aria-hidden /> : <XCircle size={16} aria-hidden />}
            {record.correct ? `Correct. +${current.xp} Business IQ.` : "Not quite."}
          </p>
          <p className="text-stone-300">{current.explanation}</p>
          <button type="button" className={BTN_GHOST} onClick={() => setRevealedId(null)}>
            {hasMore ? "Next question" : "Done"}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={BTN_GREEN} onClick={submit}>Answer</button>
          <button type="button" className={BTN_GHOST} onClick={onSkip}>
            <SkipForward size={16} aria-hidden /> Skip
          </button>
        </div>
      )}
    </Tablet>
  );
}
