"use client";

import { Skull } from "lucide-react";
import { useMemo, useState } from "react";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_GREEN } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { advisorGuide, effectiveStage, type GuideTarget } from "@/lib/game/guide";
import { drawRituals } from "@/lib/game/rituals";
import type { Allocation, GameState, RitualId, TurnDecision } from "@/lib/game/types";
import { AdvisorWhisper } from "./AdvisorWhisper";
import { CoachChip } from "./CoachChip";
import { ManaDistributor } from "./ManaDistributor";
import { PricingSlider } from "./PricingSlider";
import { RitualCards } from "./RitualCards";

export interface CommandDeckProps {
  readonly state: GameState;
  readonly busy: boolean;
  readonly onResolve: (decision: TurnDecision) => void;
}

const DEFAULT_ALLOCATION: Allocation = { rd: 25, marketing: 40, wellness: 20, debt: 15 };

/** Remount with key={month} so each turn starts from the current price. */
export function CommandDeck({ state, busy, onResolve }: CommandDeckProps) {
  const [price, setPrice] = useState<number>(state.venture.price);
  const [allocation, setAllocation] = useState<Allocation>(DEFAULT_ALLOCATION);
  const [ritualId, setRitualId] = useState<RitualId | null>(null);
  const rituals = useMemo(() => drawRituals(state.seed, state.month), [state.seed, state.month]);
  const [priceTouched, setPriceTouched] = useState(false);
  const [allocationTouched, setAllocationTouched] = useState(false);
  const planning = state.phase.kind === "planning";

  const stage = effectiveStage(state);
  const advice = advisorGuide({ guided: state.guided, stage, planning, priceTouched, allocationTouched, ritualChosen: ritualId !== null });
  const hl = (t: GuideTarget): boolean => state.guided && planning && advice.target === t;

  return (
    <div className="space-y-3">
      <AdvisorWhisper text={advice.text} />
      <Tablet as="aside" aria-label="Command Deck" className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-emerald-300">Command Deck</h2>
          <span className="rounded border border-amber-600/60 px-2 py-0.5 text-sm tabular-nums text-amber-200">Month {state.month} / 12</span>
        </div>
        <CoachChip venture={state.venture} last={state.history.length > 0 ? state.history[state.history.length - 1].metrics : null} />
        <PricingSlider
          venture={state.venture}
          price={price}
          onChange={(p) => {
            setPriceTouched(true);
            setPrice(p);
          }}
          highlight={hl("price")}
        />
        <ManaDistributor
          venture={state.venture}
          allocation={allocation}
          onChange={(a) => {
            setAllocationTouched(true);
            setAllocation(a);
          }}
          stage={stage}
          highlight={hl("mana")}
        />
        <RitualCards rituals={rituals} selected={ritualId} onSelect={setRitualId} stage={stage} highlight={hl("ritual")} />
        <button
          type="button"
          disabled={!planning || busy}
          onClick={() => {
            playSfx("summon");
            onResolve({ price, allocation, ritualId });
          }}
          className={`${BTN_GREEN} w-full text-lg ${hl("resolve") ? "guide-pulse" : ""}`}
        >
          <Skull size={18} aria-hidden /> {busy ? "The Lich stirs..." : state.guided ? "End Month" : "Resolve the Month"}
        </button>
      </Tablet>
    </div>
  );
}
