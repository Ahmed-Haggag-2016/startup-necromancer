/** Documented lower bound on monthly churn, avoids division by zero in LTV. */
export const MIN_CHURN = 0.005;
export const MAX_CHURN = 0.35;
/** Price may move between these multiples of the reference price. */
export const PRICE_MIN_FACTOR = 0.4;
export const PRICE_MAX_FACTOR = 2.5;
/** Finite sentinel returned for LTV:CAC when CAC is zero (JSON safe, shown as "No CAC"). */
export const NO_CAC_RATIO = 999;
/** Dollars of R&D spend that add one point of product quality at full productivity. */
export const RD_SCALE = 1200;
/** Dollars of wellness spend that add one point of morale. */
export const WELLNESS_SCALE = 400;
export const MORALE_DECAY = 2;
export const QUALITY_DECAY = 1.5;
export const MAX_VIRAL = 0.4;
