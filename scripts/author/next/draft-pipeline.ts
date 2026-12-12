// Generate releases/draft/challenges/pipeline.yaml. Run: npx tsx scripts/author/next/draft-pipeline.ts
import { emitSuite } from "./revision-common.js";
import { keepHeadroom } from "./revision-common.js";
import { pipelineItems } from "./pipeline.js";

const items = keepHeadroom(pipelineItems());
console.log(`wrote ${emitSuite("pipeline", items.map((g) => g.authored), items.flatMap((g) => g.testFiles ?? []))}`);
