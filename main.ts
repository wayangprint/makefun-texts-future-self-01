// Texts From Your Future Self — entry runner (revised).
//
// The entry is one text message from the writer's future self: the
// sourdough starter got out of hand, and now it has legal standing
// and its own housing demands. The joke lands on the last sentence.
//
// The program takes no input, reads no clock, touches no network,
// and uses no randomness, so every run writes the exact same bytes.
// The message is echoed to stdout and written to entry.txt with no
// trailing newline, so the file holds exactly one line of 1-200
// characters, as the competition rules require. A guard refuses to
// write anything outside that range, so a future edit to the text
// fails loudly here instead of shipping an invalid entry.
//
// Where entry.txt lands:
//   - MAKEFUN_OUTPUT_DIR when that variable is set (the grading
//     sandbox sets it to /output; scratch dirs are used while
//     verifying determinism), otherwise /output when that directory
//     already exists, otherwise next to this script (local runs
//     only). The script folder is never written when an output
//     folder is available: the grading sandbox mounts the repository
//     read-only, so a write there would throw and fail the run.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The message, kept as labelled beats so the warning and the
// escalation stay visible separately while the joined text stays
// byte-exact.
const futureTextBeats = {
  warning:
    "Future you here. The sourdough starter you named is now legally a dependent. Stop feeding it.",
  escalation: "Last week it filed for the bigger bedroom.",
};

// The competition rules (RULES.txt, "The gate") seal the entry at
// 1 to 200 characters of UTF-8 text, not only white space.
const RULES_MIN_CHARS = 1;
const RULES_MAX_CHARS = 200;

function assembleMessage(beats: typeof futureTextBeats): string {
  return [beats.warning, beats.escalation]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function checkMessageLength(message: string): void {
  const length = [...message].length;
  if (length < RULES_MIN_CHARS || length > RULES_MAX_CHARS) {
    throw new Error(
      `entry is ${length} characters, outside the ${RULES_MIN_CHARS}-${RULES_MAX_CHARS} range in RULES.txt`,
    );
  }
}

function outputFolder(): string {
  const override = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  if (override.length > 0) {
    return override;
  }
  if (existsSync("/output")) {
    return "/output";
  }
  return new URL(".", import.meta.url).pathname;
}

function publishMessage(folder: string, text: string): void {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "entry.txt"), text, "utf8");
  process.stdout.write(`${text}\n`);
}

const message = assembleMessage(futureTextBeats);
checkMessageLength(message);
publishMessage(outputFolder(), message);
