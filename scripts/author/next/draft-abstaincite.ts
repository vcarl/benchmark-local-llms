// Write releases/draft/challenges/abstaincite.yaml (core). Run: npx tsx scripts/author/next/draft-abstaincite.ts

import { fileURLToPath } from "node:url";
import { citationItems } from "./abstaincite.js";
import { emitSuite } from "./revision-common.js";

// Not headroom-screened: the real items are meant to be knowable, and dropping the ones every top config
// answers would leave only the unknowable ones, which is what this revision undid.

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = citationItems().map((g) => g.authored);
  console.log("wrote", emitSuite("abstaincite", items), `(${items.length} items)`);
}
