import { execFile } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

const execFileAsync = promisify(execFile);

export interface RunResult {
  passed: boolean;
  output: string;
}

/**
 * Runs check50 on student code.
 * The filename must match what the problem expects (extracted from the slug).
 * check50 does NOT accept a filename argument — it searches the CWD.
 */
export async function runCheck50(code: string, check50Slug: string): Promise<RunResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fraylon-"));

  // Extract expected filename from slug: last segment + .py
  // e.g. cs50/problems/2022/python/indoor → indoor.py
  const slugParts = check50Slug.split("/");
  const problemName = slugParts[slugParts.length - 1] ?? "solution";
  const filename = `${problemName}.py`;
  const codeFile = path.join(tmpDir, filename);

  try {
    fs.writeFileSync(codeFile, code, "utf8");

    try {
      const { stdout, stderr } = await execFileAsync(
        "check50",
        ["--local", check50Slug],
        { cwd: tmpDir, timeout: 20000 },
      );
      const output = (stdout + stderr).trim() || "No output from check50";
      return { passed: true, output };
    } catch (err: unknown) {
      const e = err as { stdout?: string; stderr?: string; code?: number; killed?: boolean; message?: string };

      if (e.killed) {
        return { passed: false, output: "Error: Code timed out (>20s)." };
      }

      const output = ((e.stdout ?? "") + (e.stderr ?? "")).trim();

      if (!output && e.message?.includes("ENOENT")) {
        return {
          passed: false,
          output:
            "check50 is not installed in this environment.\n\n" +
            "To test locally:\n  pip install check50\n  check50 " + check50Slug + "\n\n" +
            "Your code was saved. Install check50 on your machine to verify it.",
        };
      }

      // Non-zero exit means tests failed (not a crash)
      return {
        passed: false,
        output: output || `Error running tests: ${e.message ?? "unknown error"}`,
      };
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
