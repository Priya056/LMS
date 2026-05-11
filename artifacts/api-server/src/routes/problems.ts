import { Router } from "express";
import { db, problemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetProblemParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const all = await db.select().from(problemsTable).orderBy(problemsTable.id);
  const cs50p = all.filter((p) => p.course === "cs50p");
  const cs50ai = all.filter((p) => p.course === "cs50ai");
  return res.json({ cs50p, cs50ai });
});

router.get("/:id", async (req, res) => {
  const parsed = GetProblemParams.safeParse({ id: Number(req.params["id"]) });
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const [problem] = await db.select().from(problemsTable).where(eq(problemsTable.id, parsed.data.id)).limit(1);
  if (!problem) {
    return res.status(404).json({ error: "Problem not found" });
  }

  return res.json(problem);
});

export default router;
