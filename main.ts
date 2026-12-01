// Sell Ice to a Penguin in One Line — entry program.
//
// The pitch: a penguin already lives on ice, so the only sale that works is
// not "more ice" but scarcity and status — its iceberg just retired, and this
// cube is the last beachfront property in Antarctica. The tiny umbrella is
// the joke that closes the deal. No snow, cold or fish jokes: the angle is
// real estate, not weather.
//
// The program is fully deterministic (no randomness, no clock, no network)
// and uses only the Node standard library. It writes exactly one line of
// text to /output/entry.txt.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

// The competition gate: /output/entry.txt must hold 1 to 199 characters of
// UTF-8 text, not only whitespace, on a single line.
const MAX_CHARS = 199;

// Step 1 — Author the pitch line.
// The line is a setup plus a close: the iceberg retired (the problem), the
// cube is scarce luxury real estate (the reason to buy), the tiny umbrella
// is the laugh, and "Sign here." is the ask. It is written here as one
// literal so the output is byte-identical on every run.
const PITCH =
  "Sir, your iceberg retired this morning. This cube is the last beachfront " +
  "property in Antarctica: hand-chilled, small-batch, glacier-sourced, and " +
  "the tiny umbrella is on the house. Sign here.";

// Step 2 — Validate the line before anything is written.
// The gate requires 1 to 199 characters of UTF-8 text, not only whitespace,
// and exactly one line: no newline characters anywhere inside the text.
function validatePitch(line: string): void {
  if (line.length === 0) {
    throw new Error("pitch is empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `pitch is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("pitch is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("pitch must be a single line");
  }
}

// Step 3 — Normalise the line for output.
// Collapse any accidental double spaces and trim the ends, so the written
// file holds exactly the intended sentence and nothing else. This is a
// pure string transform: same input, same output, every run.
function normalisePitch(line: string): string {
  return line.replace(/ {2,}/g, " ").trim();
}

// Step 4 — Prepare the output directory.
// Create /output if it is missing, but never delete it or anything inside
// it: the sandbox owns that directory and we only add our one file to it.
function prepareOutputDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

// Step 5 — Write the entry deterministically.
// Write to a staging file in the system temp directory first (the script's
// own directory may be read-only in the grading sandbox), then copy it into
// place and make it writable, so a partial write can never leave a broken
// entry.txt behind. The file ends with exactly one trailing newline, which
// keeps it one line of text rather than a line plus a blank one.
function writeEntry(line: string, outDir: string): void {
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "sell-ice-"));
  const staging = path.join(stagingDir, "entry.txt");
  const target = path.join(outDir, "entry.txt");
  fs.writeFileSync(staging, line + "\n", "utf8");
  fs.copyFileSync(staging, target);
  fs.chmodSync(target, 0o644);
  fs.unlinkSync(staging);
  fs.rmdirSync(stagingDir);
}

// Step 6 — Verify the written file byte for byte.
// Read the result back and compare it with what we meant to write, then
// check the gate again on the file itself: one line, within the character
// limit, not only whitespace. If anything differs, fail loudly instead of
// handing a corrupt entry to the judge.
function verifyEntry(line: string, outDir: string): void {
  const target = path.join(outDir, "entry.txt");
  const written = fs.readFileSync(target, "utf8");
  if (written !== line + "\n") {
    throw new Error("verification failed: entry.txt does not match the pitch");
  }
  const body = written.replace(/\n$/, "");
  if (body.length === 0 || body.length > MAX_CHARS || body.trim().length === 0) {
    throw new Error("verification failed: entry.txt fails the gate");
  }
  if (body.includes("\n") || body.includes("\r")) {
    throw new Error("verification failed: entry.txt is not a single line");
  }
}

function main(): void {
  validatePitch(PITCH);
  const line = normalisePitch(PITCH);
  validatePitch(line);
  prepareOutputDir("/output");
  writeEntry(line, "/output");
  verifyEntry(line, "/output");
  console.log(`wrote ${line.length}-character pitch to /output/entry.txt`);
}

main();
