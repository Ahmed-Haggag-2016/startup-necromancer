import type { QuizQuestion } from "@/lib/game/types";

/** Guided Mode knowledge checks. Two after the month 3 report, two after month 6. */
export const QUIZ: readonly QuizQuestion[] = [
  {
    id: "quiz-cac-ltv",
    month: 3,
    pillar: "marketing",
    question: "Your Customer Acquisition Cost (CAC) is $50 and each customer's Lifetime Value (LTV) is $40. Is that good?",
    options: [
      "Yes, every customer pays you back",
      "No, you lose about $10 on every customer you win",
      "Yes, because LTV is above zero",
      "Cannot tell without knowing the price",
    ],
    correctIndex: 1,
    explanation: "LTV:CAC is 40 / 50 = 0.8. Below 1 means each new customer costs more than they ever return. Aim for 3 or more.",
    xp: 40,
  },
  {
    id: "quiz-runway",
    month: 3,
    pillar: "finance",
    question: "You have $30,000 in cash and lose $10,000 net each month. How many months until broke?",
    options: ["1 month", "3 months", "10 months", "30 months"],
    correctIndex: 1,
    explanation: "Runway = cash / net burn = 30,000 / 10,000 = 3 months. Cash, not profit, decides survival.",
    xp: 40,
  },
  {
    id: "quiz-price-demand",
    month: 6,
    pillar: "pricing",
    question: "You raise your price 10% and lose 5% of your buyers. What happens to Soul Income (revenue)?",
    options: [
      "It rises by about 4.5%",
      "It falls by about 5%",
      "It stays exactly the same",
      "It falls by about 15%",
    ],
    correctIndex: 0,
    explanation: "1.10 x 0.95 = 1.045, so revenue rises about 4.5%. Buyers who barely react to price are called inelastic.",
    xp: 40,
  },
  {
    id: "quiz-churn-lifetime",
    month: 6,
    pillar: "strategy",
    question: "Monthly churn is 10%. About how long does an average customer stay?",
    options: ["1 month", "5 months", "10 months", "100 months"],
    correctIndex: 2,
    explanation: "Average customer lifetime = 1 / churn = 1 / 0.10 = 10 months. Cutting churn raises LTV directly.",
    xp: 40,
  },
];

export function getQuiz(id: string): QuizQuestion | undefined {
  return QUIZ.find((q) => q.id === id);
}

export function quizForMonth(month: number): readonly QuizQuestion[] {
  return QUIZ.filter((q) => q.month === month);
}
