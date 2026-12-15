import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { describe, it } from "node:test";

const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  encoding: "utf8"
}).trim();

function git(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8", cwd: repoRoot });
}

/**
 * GitHub Actions unpacks this repo from an archive and follows symlinks.
 * Skill links created by .ai-agent-skills/install.sh point outside that
 * archive, so a tracked symlink aborts the job before action.yml runs.
 */
describe("GitHub Action archive", () => {
  it("does not track symlinks the runner would follow", () => {
    const symlinks = git(["ls-files", "-s"])
      .split("\n")
      .filter((line) => line.startsWith("120000 "));

    assert.deepEqual(
      symlinks,
      [],
      "Tracked symlinks break action download. Install IDE links locally with .ai-agent-skills/install.sh."
    );
  });

  it("ignores IDE skill trees installed by install.sh", () => {
    const paths = [
      ".cursor/skills/python-style",
      ".cursor/rules/00-coding-standards.mdc",
      ".claude/skills/python-style",
      ".github/skills/python-style",
      ".agents/skills/python-style"
    ];

    for (const path of paths) {
      const result = spawnSync("git", ["check-ignore", "-q", path], { cwd: repoRoot });
      assert.equal(result.status, 0, `${path} must stay untracked`);
    }
  });
});
