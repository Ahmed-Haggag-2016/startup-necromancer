import { Eye, ScrollText } from "lucide-react";
import type { ContentMode } from "@/lib/game/types";

export function ModeBadge({ mode }: { readonly mode: ContentMode }) {
  const oracle = mode === "oracle";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${oracle ? "border-emerald-500 text-emerald-300" : "border-stone-600 text-stone-300"}`}
    >
      {oracle ? <Eye size={12} aria-hidden /> : <ScrollText size={12} aria-hidden />}
      {oracle ? "Oracle Connected" : "Offline Grimoire"}
    </span>
  );
}
