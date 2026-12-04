"use client";

import { Download, Share2 } from "lucide-react";
import { useState } from "react";
import { BTN_GHOST } from "@/components/ui/styles";
import { buildCardModel, cardShareText, renderCardPng } from "@/lib/game/cardImage";
import type { GameState, RunOutcome } from "@/lib/game/types";

export function ShareCardButton({ state, outcome }: { readonly state: GameState; readonly outcome: RunOutcome }) {
  const [status, setStatus] = useState("");

  const share = async (): Promise<void> => {
    const card = buildCardModel(state, outcome);
    const blob = await renderCardPng(card);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "founder-card.png";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Founder Card saved as founder-card.png.");
      return;
    }
    try {
      await navigator.clipboard.writeText(cardShareText(card));
      setStatus("Image unavailable. Card text copied to the clipboard.");
    } catch {
      setStatus("Sharing is unavailable in this browser.");
    }
  };

  return (
    <div>
      <button type="button" onClick={() => void share()} className={`${BTN_GHOST} w-full`}>
        <Download size={16} aria-hidden /> <Share2 size={16} aria-hidden /> Share Founder Card
      </button>
      <p role="status" className="mt-1 text-xs text-stone-300">{status}</p>
    </div>
  );
}
