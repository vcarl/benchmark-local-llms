import { readdirSync, readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { buildCredits, OUT } from "./credits.js";

const vendor = path.join(path.dirname(fileURLToPath(import.meta.url)), "next/vendor");

it("every vendor folder is credited, and the generated site file is current", () => {
  const folders = readdirSync(vendor, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const committed = JSON.parse(readFileSync(OUT, "utf8")) as { folder: string; license: string; suites: string[] }[];
  expect(committed.map((c) => c.folder)).toEqual(folders);
  expect(committed).toEqual(buildCredits());
  for (const c of committed) expect(c.suites.length > 0 && c.license !== "").toBe(true);
});
