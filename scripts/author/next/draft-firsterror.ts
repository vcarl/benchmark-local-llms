// F5 — write releases/draft/challenges/firsterror.yaml.
// Run: npx tsx scripts/author/next/draft-firsterror.ts

import { fileURLToPath } from "node:url";
import { firstErrorItems } from "./firsterror.js";
import { emitSuite, keepHeadroom } from "./revision-common.js";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = keepHeadroom(firstErrorItems()).map((g) => g.authored);
  console.log("wrote", emitSuite("firsterror", items), `(${items.length} items)`);
}
