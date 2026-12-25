// ─── Student's t ─────────────────────────────────────────────────────────────
//
// How far an estimate may stray from the truth, in standard errors, when the
// standard error itself was estimated from few observations. "df" is degrees of
// freedom: here, the number of item families minus one.

/**
 * Chance of a value at least as far from 0 as `t`, in either direction, when
 * there is no real difference. For whole `df` the distribution has an exact
 * finite sum in θ = atan(t / √df) (Abramowitz & Stegun, 26.7.3 and 26.7.4), so
 * it needs no table or fitted constants.
 */
export const tTwoSidedP = (t: number, df: number): number => {
  const theta = Math.atan(Math.abs(t) / Math.sqrt(df));
  const cos2 = Math.cos(theta) ** 2;
  const odd = df % 2 === 1;
  let term = odd ? Math.cos(theta) : 1;
  let sum = df === 1 ? 0 : term;
  for (let k = odd ? 3 : 2; k < df; k += 2) {
    term *= (cos2 * (k - 1)) / k;
    sum += term;
  }
  const within = odd ? (2 / Math.PI) * (theta + Math.sin(theta) * sum) : Math.sin(theta) * sum;
  return Math.max(0, 1 - within);
};

/**
 * Standard errors on each side of an estimate that make a 95% interval: the `t`
 * whose {@link tTwoSidedP} is 5%, found by bisection. 2.776 at 4 df, falling
 * toward 1.96 as `df` grows.
 */
export const tCrit = (df: number): number => {
  let lo = 0;
  let hi = 13; // above the largest answer, 12.706 at 1 df
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (tTwoSidedP(mid, df) > 0.05) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
