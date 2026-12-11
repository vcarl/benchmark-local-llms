// Aggregates scripts/author/next/vendor/*/CREDIT.json into webapp/src/lib/credits.json (the public "Item sources" list).
// Run: npx tsx scripts/author/credits.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "next/vendor");
export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../webapp/src/lib/credits.json");

export interface Credit { folder: string; name: string; url: string; license: string; suites: string[]; attribution: string }

export const buildCredits = (): Credit[] =>
  readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ folder: d.name, ...JSON.parse(readFileSync(path.join(root, d.name, "CREDIT.json"), "utf8")) }) as Credit)
    .sort((a, b) => a.folder.localeCompare(b.folder));

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(OUT, `${JSON.stringify(buildCredits(), null, 2)}\n`);
