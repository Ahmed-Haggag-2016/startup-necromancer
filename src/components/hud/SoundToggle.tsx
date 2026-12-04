"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { isMuted, playSfx, setMuted } from "@/lib/audio";

export function SoundToggle() {
  const [muted, setLocal] = useState<boolean>(false);

  useEffect(() => {
    setLocal(isMuted());
  }, []);

  const toggle = (): void => {
    const next = !muted;
    setMuted(next);
    setLocal(next);
    if (!next) playSfx("uiClick");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={muted}
      aria-label={muted ? "Unmute sound" : "Mute sound"}
      className="rounded border border-stone-600 bg-stone-900 p-2 text-amber-100 hover:border-emerald-400"
    >
      {muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
    </button>
  );
}
