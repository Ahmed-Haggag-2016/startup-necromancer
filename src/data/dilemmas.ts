import type { Dilemma } from "@/lib/game/types";

export const DILEMMAS: readonly Dilemma[] = [
  {
    id: "dilemma-auditor",
    seconds: 15,
    question:
      "Suppose the Liquidity Reaper's ledger showed only 2 months of runway left, even though the P&L looks profitable on paper. This is a thought experiment, not your live books. What do you do first?",
    options: [
      {
        text: "Cut non-essential spend and collect receivables to extend runway.",
        quality: "best",
        explanation:
          "Runway = cash / net burn. You can raise it by cutting burn and pulling cash forward, both within your control today.",
      },
      {
        text: "Show the Reaper the profit forecast and hope it reassures it.",
        quality: "partial",
        explanation:
          "A forecast helps credibility, but profit on paper is not cash in the vault.",
      },
      {
        text: "Launch a big marketing push to grow out of the problem.",
        quality: "wrong",
        explanation:
          "Marketing spend raises burn now and pays back over months. With 2 months of runway you may die first.",
      },
    ],
  },
  {
    id: "dilemma-venom",
    seconds: 15,
    question:
      "Suppose the CAC Leviathan offered $500k for 40% of the company to fuel more ad spend. Imagine you had 6 months of runway and an LTV:CAC of 2.5. This is a thought experiment, not your live books. Your move?",
    options: [
      {
        text: "Counter with a smaller raise at a higher valuation, using your runway as leverage.",
        quality: "best",
        explanation:
          "Time is leverage. With 6 months of runway you do not need the deal, so you can negotiate valuation and size.",
      },
      {
        text: "Accept to bank the cash and focus on product.",
        quality: "partial",
        explanation:
          "Cash is safe, but 40% dilution is steep when you are not near death.",
      },
      {
        text: "Walk out and refuse any outside capital forever.",
        quality: "wrong",
        explanation:
          "Rejecting all capital ignores the option to grow faster when LTV:CAC supports it. Leverage is for negotiating, not for quitting.",
      },
      {
        text: "Ask for a lower price to be safe.",
        quality: "wrong",
        explanation: "A lower price is the same as selling more of your company for the same cash.",
      },
    ],
  },
  {
    id: "dilemma-hydra",
    seconds: 15,
    question:
      "Suppose three rivals slashed prices by 20% and your customers began to flee. Imagine your elasticity were 1.5 and your gross margin 45%. This is a thought experiment, not your live books. What do you do?",
    options: [
      {
        text: "Hold price, add differentiated value, and target your least price-sensitive customers.",
        quality: "best",
        explanation:
          "A 20% cut on a 45% margin needs roughly 80% more volume just to keep gross profit. Defending value beats a price war.",
      },
      {
        text: "Match half the cut and watch churn.",
        quality: "partial",
        explanation:
          "A partial cut limits the loss of volume but still gives up margin you may not recover.",
      },
      {
        text: "Match the 20% cut across the board immediately.",
        quality: "wrong",
        explanation:
          "With elasticity 1.5, a cut lifts volume by about 30%, but the lost margin per sale is larger. Gross profit falls.",
      },
    ],
  },
  {
    id: "dilemma-reaper",
    seconds: 15,
    question:
      "Suppose the Valuation Overlord threatened a $40k penalty, or offered a $15k settlement with a gag clause, and your odds of winning a fight were 30%. This is a thought experiment, not your live books. What now?",
    options: [
      {
        text: "Settle for $15k. A 30% chance to save $40k has an expected saving of $12k, below the settlement.",
        quality: "partial",
        explanation:
          "Right instinct to compare expected values, but you should also ask whether a better settlement exists.",
      },
      {
        text: "Negotiate a lower settlement, citing your fighting odds as your BATNA.",
        quality: "best",
        explanation:
          "A credible alternative (fighting) is your leverage. EV of fighting is 0.3 x $40k = $12k, so push the settlement below that.",
      },
      {
        text: "Ignore the notice and hope it goes away.",
        quality: "wrong",
        explanation: "Silence converts a negotiable cost into a default judgment.",
      },
      {
        text: "Fight to the end on principle.",
        quality: "wrong",
        explanation: "Principle is not a financial plan. Fighting costs more in fees and focus than settling.",
      },
    ],
  },
];

export function getDilemma(id: string): Dilemma | undefined {
  return DILEMMAS.find((d) => d.id === id);
}
