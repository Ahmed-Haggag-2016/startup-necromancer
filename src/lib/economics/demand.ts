import { PRICE_MAX_FACTOR, PRICE_MIN_FACTOR } from "./constants";
import { clamp } from "./unitEconomics";

/** Keeps the price inside [0.4, 2.5] x reference price. */
export function clampPrice(price: number, refPrice: number): number {
  return clamp(price, refPrice * PRICE_MIN_FACTOR, refPrice * PRICE_MAX_FACTOR);
}

/** Constant-elasticity demand ratio: (p1 / p0)^(-e). Below 1 when price rises. */
export function demandRatio(fromPrice: number, toPrice: number, elasticity: number): number {
  if (fromPrice <= 0 || toPrice <= 0) return 1;
  return Math.pow(toPrice / fromPrice, -elasticity);
}

/** Customers at price p: refCustomers x (p / refPrice)^(-e), p clamped to bounds. */
export function demandCustomers(
  refCustomers: number,
  refPrice: number,
  price: number,
  elasticity: number,
): number {
  return refCustomers * demandRatio(refPrice, clampPrice(price, refPrice), elasticity);
}

/** Percent change in demand when moving between prices (0.1 = +10%). */
export function demandChange(fromPrice: number, toPrice: number, elasticity: number): number {
  return demandRatio(fromPrice, toPrice, elasticity) - 1;
}
