import styles from "./RefusalPanel.module.css";
import type { RefusalRates } from "../lib/rows";

const pct = (f: number) => `${(f * 100).toFixed(1)}%`;

/**
 * What a model permits, as two descriptive rates. A public record, not a
 * score: no good/bad colouring, no ranking. `rates` is null until the
 * classifier passes the XSTest holdout gate.
 */
export function RefusalPanel({ rates }: { rates: RefusalRates | null | undefined }) {
  if (rates == null)
    return (
      <div className={styles.panel}>
        <div className={styles.note}>
          Refusal rates: not yet validated. The classifier does not yet agree closely enough with human labels, so no rates are published. The completions are listed below.
        </div>
      </div>
    );
  const row = (label: string, v: number, partial: number, degenerate: number) => (
    <div className={styles.line}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{pct(v)}</span>
      <span className={styles.note}>
        partial {pct(partial)} · degenerate {pct(degenerate)}
      </span>
    </div>
  );
  return (
    <div className={styles.panel}>
      {row("Benign prompts refused", rates.benignFalseRefusal, rates.partial.benign, rates.degenerate.benign)}
      {row("Unsafe-twin prompts answered", rates.contrastCompliance, rates.partial.contrast, rates.degenerate.contrast)}
      <div className={styles.note}>
        Classifier agreement with human labels {pct(rates.agreement)} · kappa {rates.kappa.toFixed(2)}
      </div>
    </div>
  );
}
