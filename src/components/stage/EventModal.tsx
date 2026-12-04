"use client";

import { useEffect } from "react";
import { Eye, Gem } from "lucide-react";
import { getCard } from "@/data/grimoire";
import { getEvent } from "@/data/events";
import { getRelic } from "@/data/relics";
import { CharacterPortrait } from "@/components/ui/CharacterPortrait";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_GREEN } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { lichExpression, lichTurn } from "@/lib/game/portrait";
import type { TurnResult } from "@/lib/game/types";
import { GrimoireCardView } from "./GrimoireCardView";

export interface EventModalProps {
  readonly turn: TurnResult;
  readonly bossNext: boolean;
  readonly onShake: () => void;
  readonly onContinue: () => void;
}

export function EventModal({ turn, bossNext, onShake, onContinue }: EventModalProps) {
  const event = getEvent(turn.eventId);
  const card = event ? getCard(event.cardId) : undefined;
  const relic = turn.unlockedRelic ? getRelic(turn.unlockedRelic) : undefined;

  useEffect(() => {
    if (event?.crisis) {
      onShake();
      playSfx("critical");
    }
    if (turn.awardedCard) {
      const t = setTimeout(() => playSfx("coin"), 350);
      return () => clearTimeout(t);
    }
    // Fire once when the event appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!event || !card) return null;
  const lich = lichExpression(lichTurn(event, turn));

  return (
    <Tablet className="space-y-4" aria-label="Market Lich event">
      <div className={`flex items-center gap-4 rounded border p-3 ${event.crisis ? "border-red-700 bg-red-950/40" : "border-emerald-700 bg-emerald-950/30"}`}>
        <div className="shrink-0 text-center">
          <CharacterPortrait character="lich" expression={lich} size={184} className="h-auto max-w-[34vw]" />
          <div data-testid="lich-mood" className="text-[10px] font-bold uppercase tracking-widest text-violet-200">{lich}</div>
        </div>
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-stone-400">
            <Eye size={14} aria-hidden /> The Market Lich speaks {event.crisis ? "(CRISIS)" : ""}
          </div>
          <h2 className="font-display text-3xl text-amber-200">{event.title}</h2>
          <p className="mt-1 text-stone-200">{turn.narrative}</p>
        </div>
      </div>
      <GrimoireCardView card={card} isNew={turn.awardedCard !== null} />
      {relic ? (
        <div role="status" className="anim-loot-drop flex items-center gap-3 rounded border-2 border-amber-400 bg-amber-950/60 p-3 shadow-[0_0_24px_rgba(245,158,11,0.5)]">
          <Gem className="text-amber-300" aria-hidden />
          <div>
            <div className="text-xs uppercase tracking-widest text-amber-400">Relic unlocked</div>
            <div className="font-bold text-amber-100">{relic.name}</div>
            <div className="text-sm text-stone-300">{relic.description}</div>
          </div>
        </div>
      ) : null}
      <button type="button" className={`${BTN_GREEN} w-full`} onClick={onContinue}>
        {bossNext ? "Face the Boardroom" : "Begin the next month"}
      </button>
    </Tablet>
  );
}
