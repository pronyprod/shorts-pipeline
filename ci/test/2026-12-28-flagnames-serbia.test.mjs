// 2026-12-28: the long-form script check said "names Serbia but its flag is not on screen" with the Serbian flag (rs)
// on screen: Intl names the old code CS ("Serbia and Montenegro" in some builds, "Serbia" in others) as Serbia too.
// Old, withdrawn codes are not flags we can show, so they never count.
import assert from "node:assert/strict";
import { test } from "node:test";
import { flagNamesIn } from "../rules.mjs";

test("2026-12-28 Serbia is rs, never the withdrawn code cs", () => {
  assert.deepEqual(flagNamesIn("Serbia is the Russian flag upside down, unlike Russia."), ["rs", "ru"]);
});
