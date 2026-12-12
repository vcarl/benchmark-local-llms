// Generate releases/draft/challenges/amendments.yaml. Run: npx tsx scripts/author/next/draft-amendments.ts
import { amendmentItems } from "./amendments.js";
import { emitSuite, keepHeadroom } from "./revision-common.js";

console.log("wrote", emitSuite("amendments", keepHeadroom(amendmentItems()).map((g) => g.authored)));
