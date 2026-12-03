// late-for-work-excuse — entry for make.fun.
// The entry is one single-sentence excuse for being late to work: the
// owner's smart lock updated overnight and now only opens for the version
// of them that leaves on time — a version that does not exist yet. Fresh
// angle (no traffic, no alarm clock), one concrete detail (the smart lock),
// one breath, twist the reader cannot see coming until the last three words.
//
// This program validates the line against the sealed gate (1..120 UTF-8
// characters, not only whitespace, a single line, exactly one sentence),
// writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// then reads it back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "My smart lock updated overnight and now it only opens for the version of me that leaves on time, and I don't.";

// The sealed gate from the competition kit: 1 to 120 characters.
const MAX_CHARS = 120;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  // The judge breaks an exact win-rate tie on the smaller text in bytes,
  // so report both counts: this line is plain ASCII, where they agree.
  console.log(
    `wrote ${[...ENTRY].length} characters (${Buffer.byteLength(ENTRY, "utf8")} bytes) to ${outPath}`,
  );
}

main();
