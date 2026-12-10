// 2026-12-10: `dispatch episode --channel fakta --dry-run` STARTED a real run (48547809620): the door's flag is --dry
// and it ignored the unknown --dry-run. The door must refuse any option it does not know, before doing anything.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dispatchBadOptions } from "../rules.mjs";

test("2026-12-10 door ignored --dry-run and started a real run: unknown options are refused", () => {
  assert.deepEqual(dispatchBadOptions("episode", ["--channel", "fakta", "--dry-run"]), ["--dry-run"]);
  assert.deepEqual(dispatchBadOptions("episode", ["--channel", "fakta", "--dry"]), []);
  assert.deepEqual(dispatchBadOptions("episode", ["--channel", "fakta", "--redo", "Ep030", "--note", "fix --x in text"]), []);
  assert.deepEqual(dispatchBadOptions("schedule", ["--channel", "fakta", "--at", "2026-12-11T10:00:00+07:00", "--what", "x", "--only-if-unfinished", "Ep035"]), []);
  assert.deepEqual(dispatchBadOptions("expect", ["--type", "fbpost", "--day", "2026-12-11", "--by", "x", "--what", "y"]), []);
  assert.deepEqual(dispatchBadOptions("var", ["STOCK", "on"]), []);
  assert.deepEqual(dispatchBadOptions("var", ["STOCK", "on", "--force"]), ["--force"]);
  assert.deepEqual(dispatchBadOptions("reels", ["--channel", "fakta", "--category-test", "fakta:ENTERTAINMENT:5"]), []);
  assert.deepEqual(dispatchBadOptions("compilation", ["--channel", "fakta", "--live", "--test"]), ["--test"]);
  // a value that looks like an option (after an option that takes a value) is a value, not an option
  assert.deepEqual(dispatchBadOptions("episode", ["--channel", "fakta", "--brief", "--short"]), []);
});
