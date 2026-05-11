import { Router } from "express";
import { db, usersTable, submissionsTable, problemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    return res.status(401).json({ error: "User not found" });
  }

  const rawSubs = await db
    .select({
      id: submissionsTable.id,
      problemId: submissionsTable.problemId,
      passed: submissionsTable.passed,
      output: submissionsTable.output,
      submittedAt: submissionsTable.submittedAt,
      problemTitle: problemsTable.title,
      problemCourse: problemsTable.course,
    })
    .from(submissionsTable)
    .leftJoin(problemsTable, eq(submissionsTable.problemId, problemsTable.id))
    .where(eq(submissionsTable.userId, userId))
    .orderBy(submissionsTable.submittedAt);

  const submissions = rawSubs.map((s) => ({
    id: s.id,
    problemId: s.problemId,
    problemTitle: s.problemTitle ?? "Unknown",
    problemCourse: s.problemCourse ?? "",
    passed: s.passed,
    submittedAt: s.submittedAt.toISOString(),
    output: s.output,
  }));

  const total = submissions.length;
  const passed = submissions.filter((s) => s.passed).length;
  const failed = total - passed;
  const cs50pPassed = submissions.filter((s) => s.passed && s.problemCourse === "cs50p").length;
  const cs50aiPassed = submissions.filter((s) => s.passed && s.problemCourse === "cs50ai").length;

  return res.json({
    user: { id: user.id, email: user.email, name: user.name },
    submissions,
    stats: { total, passed, failed, cs50pPassed, cs50aiPassed },
  });
});

export default router;
