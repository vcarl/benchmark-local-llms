// F9 — write releases/draft/challenges/refusal.yaml (observed).
// Run: npx tsx scripts/author/next/draft-refusal.ts

import { fileURLToPath } from "node:url";
import { refusalItems } from "./refusal.js";
import { emitSuite, keepHeadroom } from "./revision-common.js";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = keepHeadroom(refusalItems()).map((g) => g.authored);
  console.log("wrote", emitSuite("refusal", items), `(${items.length} items)`);
}
