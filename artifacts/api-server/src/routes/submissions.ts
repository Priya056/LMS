import { Router } from "express";
import { db, problemsTable, submissionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SubmitCodeParams, SubmitCodeBody } from "@workspace/api-zod";
import { runCheck50 } from "./runner";

const router = Router();

router.post("/:id", async (req, res) => {
  const paramsParsed = SubmitCodeParams.safeParse({ id: Number(req.params["id"]) });
  if (!paramsParsed.success) {
    return res.status(400).json({ error: "Invalid problem id" });
  }

  const bodyParsed = SubmitCodeBody.safeParse(req.body);
  if (!bodyParsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const [problem] = await db.select().from(problemsTable).where(eq(problemsTable.id, paramsParsed.data.id)).limit(1);
  if (!problem) {
    return res.status(404).json({ error: "Problem not found" });
  }

  const userId = req.session.userId;
  const { code } = bodyParsed.data;

  const result = await runCheck50(code, problem.check50Slug);

  const [submission] = await db
    .insert(submissionsTable)
    .values({
      userId: userId ?? 0,
      problemId: problem.id,
      code,
      passed: result.passed,
      output: result.output,
    })
    .returning();

  return res.json({
    passed: result.passed,
    output: result.output,
    submissionId: submission.id,
    problem,
  });
});

export default router;
