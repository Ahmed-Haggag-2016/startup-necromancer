"use client";

import { Skull } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tablet } from "@/components/ui/Tablet";
import { BTN_GREEN } from "@/components/ui/styles";
import { playSfx } from "@/lib/audio";
import { advisorGuide, effectiveStage, type GuideTarget } from "@/lib/game/guide";
import { founderExpression } from "@/lib/game/portrait";
import { previewPrice, vitals } from "@/lib/game/preview";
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
  /** Increments when the Director picks the Scheming mood. */
  readonly schemePulse?: number;
}

const INTERACT_LINGER_MS = 1400;
const SCHEME_PIN_MS = 4000;
const DEFAULT_ALLOCATION: Allocation = { rd: 25, marketing: 40, wellness: 20, debt: 15 };

/** Remount with key={month} so each turn starts from the current price. */
export function CommandDeck({ state, busy, onResolve, schemePulse = 0 }: CommandDeckProps) {
  const [price, setPrice] = useState<number>(state.venture.price);
  const [allocation, setAllocation] = useState<Allocation>(DEFAULT_ALLOCATION);
  const [ritualId, setRitualId] = useState<RitualId | null>(null);
  const rituals = useMemo(() => drawRituals(state.seed, state.month), [state.seed, state.month]);
  const [priceTouched, setPriceTouched] = useState(false);
  const [allocationTouched, setAllocationTouched] = useState(false);
  const planning = state.phase.kind === "planning";

  // The Founder schemes while a Pricing, Mana or Ritual control is being worked, then relaxes.
  const [interacting, setInteracting] = useState(false);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useCallback((): void => {
    setInteracting(true);
    if (idle.current) clearTimeout(idle.current);
    idle.current = setTimeout(() => setInteracting(false), INTERACT_LINGER_MS);
  }, []);
  useEffect(() => () => {
    if (idle.current) clearTimeout(idle.current);
  }, []);
  // Director "Scheming" pins the face for a few seconds. Any real venture change (another mood) clears it.
  const [pinned, setPinned] = useState(false);
  const seenPulse = useRef(schemePulse);
  useEffect(() => {
    if (schemePulse === seenPulse.current) return;
    seenPulse.current = schemePulse;
    setPinned(true);
    const t = setTimeout(() => setPinned(false), SCHEME_PIN_MS);
    return () => clearTimeout(t);
  }, [schemePulse]);
  useEffect(() => setPinned(false), [state.venture]);
  const v = vitals(state.venture, state.history[state.history.length - 1]);
  // Slider preview: the gross profit change from the chosen price shifts the monthly cash flow estimate.
  const previewShift = previewPrice(state.venture, price).grossProfit - previewPrice(state.venture, state.venture.price).grossProfit;
  const live = founderExpression({
    cashFlow: v.netCashFlow + previewShift,
    ltvToCac: v.ltvToCac,
    runway: v.runway,
    sanity: state.venture.morale,
    comboStreak: state.streak,
    interacting,
    bankrupt: state.venture.cash < 0,
  });
  const mood = pinned && live !== "defeated" ? "scheming" : live;

  const stage = effectiveStage(state);
  const advice = advisorGuide({ guided: state.guided, stage, planning, priceTouched, allocationTouched, ritualChosen: ritualId !== null });
  const hl = (t: GuideTarget): boolean => state.guided && planning && advice.target === t;

  return (
    <div className="space-y-3">
      <AdvisorWhisper text={advice.text} expression={mood} />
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
            touch();
            setPrice(p);
          }}
          highlight={hl("price")}
        />
        <ManaDistributor
          venture={state.venture}
          allocation={allocation}
          onChange={(a) => {
            setAllocationTouched(true);
            touch();
            setAllocation(a);
          }}
          stage={stage}
          highlight={hl("mana")}
        />
        <RitualCards rituals={rituals} selected={ritualId} onSelect={(id) => {
          touch();
          setRitualId(id);
        }} stage={stage} highlight={hl("ritual")} />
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
