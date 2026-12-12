// Write the IFBench-derived held-out suite to releases/draft/challenges/.
// Run: npx tsx scripts/author/next/draft-ifheld.ts

import { ifheldItems } from "./ifheld.js";
import { emitSuite } from "./revision-common.js";

console.log("wrote", emitSuite("ifheld", ifheldItems().map((g) => g.authored)));
