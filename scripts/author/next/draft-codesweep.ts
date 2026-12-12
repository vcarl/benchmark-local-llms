// Generate releases/draft/challenges/codesweep.yaml (+ its .test.py files). Needs Docker.
// Run: npx tsx scripts/author/next/draft-codesweep.ts
import { codesweepItems } from "./codesweep.js";
import { emitSuite, keepHeadroom } from "./revision-common.js";

const items = keepHeadroom(codesweepItems());
console.log(
  `wrote ${emitSuite("codesweep", items.map((g) => g.authored), items.flatMap((g) => g.testFiles ?? []))}`,
);
