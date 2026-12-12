// Run: npx tsx scripts/author/next/draft-composite.ts
import { fileURLToPath } from "node:url";
import { compositeItems } from "./composite.js";
import { emitSuite, keepHeadroom } from "./revision-common.js";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const items = keepHeadroom(compositeItems());
  console.log("wrote", emitSuite("composite", items.map((g) => g.authored), items.flatMap((g) => g.testFiles ?? [])));
}
