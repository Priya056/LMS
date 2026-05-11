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

export async function runCheck50(code: string, check50Slug: string): Promise<RunResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fraylon-"));
  const codeFile = path.join(tmpDir, "solution.py");

  try {
    fs.writeFileSync(codeFile, code, "utf8");

    try {
      const { stdout, stderr } = await execFileAsync(
        "check50",
        ["--local", check50Slug, "solution.py"],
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
            "To test locally:\n  pip install check50\n  check50 " + check50Slug + " solution.py\n\n" +
            "Your code was saved. Install check50 on your machine to verify it.",
        };
      }

      return {
        passed: false,
        output: output || `Error running tests: ${e.message ?? "unknown error"}`,
      };
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
