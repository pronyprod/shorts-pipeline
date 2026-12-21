// 21 Dec 2026: FaktaMantra round 2 made the stock episode Ep046, but its commit was lost: the queue-later job had taken
// Ep044 out of ci/stock/held.json while the run added Ep046, and `git pull --rebase` stopped on the conflict. The real
// commit step is replayed here with two clones of one repository.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
const h = (episode) => ({ channel: "fakta", episode, url: `https://x/${episode}.mp4`, topic: "t", made: "2026-12-21" });
const setup = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "rebase-"));
  const git = (cwd, ...a) => execFileSync("git", ["-c", "core.autocrlf=false", "-c", "init.defaultBranch=main", ...a], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const hub = path.join(dir, "hub.git");
  git(dir, "init", "-q", "--bare", hub);
  const clone = (n) => {
    git(dir, "clone", "-q", hub, n);
    const c = path.join(dir, n);
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@example.com"], ["core.autocrlf", "false"]]) git(c, "config", k, v);
    return c;
  };
  const put = (c, f, v) => { mkdirSync(path.dirname(path.join(c, f)), { recursive: true }); writeFileSync(path.join(c, f), typeof v === "string" ? v : `${JSON.stringify(v, null, 2)}\n`); };
  const commit = (c, m) => { git(c, "add", "-A"); git(c, "commit", "-q", "-m", m); };
  const a = clone("run");
  git(a, "checkout", "-q", "-B", "main");
  cpSync(path.join(root, "ci"), path.join(a, "ci"), { recursive: true, filter: (s) => !/[\\/](test|stock|meta|pending)([\\/]|$)/.test(s) });
  put(a, "ci/stock/held.json", [h("Ep044")]);
  put(a, "other.txt", "one\n");
  commit(a, "base");
  git(a, "push", "-q", hub, "HEAD:refs/heads/main");
  const b = clone("later");
  git(b, "checkout", "-q", "main");
  const pull = (c) => spawnSync("bash", ["ci/pull-rebase.sh", hub.replace(/\\/g, "/"), "main"], { cwd: c, encoding: "utf8" });
  return { hub, a, b, git, put, commit, pull };
};

test("an episode added while another job queued one: both changes survive, the episode's files too", () => {
  const { hub, a, b, git, put, commit, pull } = setup();
  put(b, "ci/stock/held.json", []);
  commit(b, "queue-later");
  git(b, "push", "-q", hub, "HEAD:refs/heads/main");
  put(a, "ci/stock/held.json", [h("Ep044"), h("Ep046")]);
  put(a, "uploads/Ep046.txt", "Title: x\n");
  commit(a, "round 2");
  const r = pull(a);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(readFileSync(path.join(a, "ci/stock/held.json"), "utf8")).map((x) => x.episode), ["Ep046"]);
  assert.match(git(a, "log", "--format=%s"), /^round 2\nqueue-later\nbase/);
  assert.equal(git(a, "status", "--porcelain"), "");
});
test("a conflict in any other file still stops, with the commit kept and no half-finished rebase", () => {
  const { hub, a, b, git, put, commit, pull } = setup();
  put(b, "other.txt", "two\n"); commit(b, "x"); git(b, "push", "-q", hub, "HEAD:refs/heads/main");
  put(a, "other.txt", "three\n"); commit(a, "mine");
  assert.notEqual(pull(a).status, 0);
  assert.match(git(a, "log", "-1", "--format=%s"), /^mine/);
  assert.doesNotMatch(git(a, "status"), /rebase in progress/);
});
test("every workflow that can touch held.json pulls through ci/pull-rebase.sh; a lost commit is kept as an artifact", () => {
  const dir = path.join(root, ".github", "workflows");
  for (const f of ["episode.yml", "health.yml", "queue-later.yml", "stock-queue.yml"]) {
    const y = readFileSync(path.join(dir, f), "utf8");
    assert.match(y, /ci\/pull-rebase\.sh/, f);
    assert.doesNotMatch(y, /pull (-q )?--rebase/, f);
  }
  const e = readFileSync(path.join(dir, "episode.yml"), "utf8");
  assert.match(e, /format-patch/);
  assert.ok(readdirSync(dir).length > 5);
});
