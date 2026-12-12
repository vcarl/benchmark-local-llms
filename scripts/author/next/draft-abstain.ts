// F8 — write releases/draft/challenges/abstain.yaml (closed-book, core). abstaincite.yaml comes from draft-abstaincite.ts.
// Run: npx tsx scripts/author/next/draft-abstain.ts

import { fileURLToPath } from "node:url";
import { abstainItems } from "./abstain-omniscience.js";
import { emitSuite } from "./revision-common.js";

// Not headroom-screened: the real items are meant to be knowable, and dropping the ones every top config
// answers would leave only the unknowable ones, which is what this revision undid.

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = abstainItems().map((g) => g.authored);
  console.log("wrote", emitSuite("abstain", items), `(${items.length} items)`);
}
