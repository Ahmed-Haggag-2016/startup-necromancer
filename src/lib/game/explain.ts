import { money, signedMoney } from "./format";
import type { TurnMetrics, TurnResult, Venture } from "./types";

const PRICE_EPSILON = 0.005;

function pctChange(from: number, to: number): number {
  return from > 0 ? Math.round(((to - from) / from) * 100) : 0;
}

/**
 * Plain-English cause chain for a resolved month. Pure: only reads values the
 * economics engine already produced. `before` is the venture at the start of the month
 * and `prev` the metrics of the previous month (null in month 1).
 */
export function explainTurn(
  before: Venture,
  prev: TurnMetrics | null,
  turn: TurnResult,
): readonly string[] {
  const m = turn.metrics;
  const after = turn.venture;
  const steps: string[] = [];

  const priceDelta = before.price > 0 ? after.price / before.price - 1 : 0;
  if (Math.abs(priceDelta) >= PRICE_EPSILON) {
    const word = priceDelta > 0 ? "raised" : "cut";
    steps.push(`You ${word} price ${Math.abs(pctChange(before.price, after.price))}% (${money(before.price)} to ${money(after.price)})`);
  } else {
    steps.push(`You held price at ${money(after.price)}`);
  }

  if (after.customers <= 0) {
    steps.push("No customers are left, so Soul Income is $0");
    steps.push(`Fixed costs and interest still drained ${money(m.opex + m.interest)}`);
    steps.push(`Net cash flow ${signedMoney(m.netCashFlow)}`);
    return steps;
  }

  const net = m.newCustomers - m.churnedCustomers;
  const netWord = net > 0 ? `up ${net}` : net < 0 ? `down ${-net}` : "unchanged";
  steps.push(`${m.newCustomers} new and ${m.churnedCustomers} lost customers, so your base is ${netWord} at ${after.customers}`);

  steps.push(`Soul Income ${money(m.revenue)} and gross profit ${money(m.grossProfit)} (${money(m.grossProfit / after.customers)} per customer)`);

  const spend = m.opex + m.interest;
  if (prev) {
    const prevSpend = prev.opex + prev.interest;
    const diff = spend - prevSpend;
    if (Math.abs(diff) >= 1) {
      steps.push(`Spending and interest ${diff > 0 ? "rose" : "fell"} ${money(Math.abs(diff))} to ${money(spend)}`);
    } else {
      steps.push(`Spending and interest stayed at ${money(spend)}`);
    }
  } else {
    steps.push(`Spending and interest cost ${money(spend)}`);
  }

  steps.push(`Net cash flow ${signedMoney(m.netCashFlow)}`);
  return steps;
}
