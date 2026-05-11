import { Router } from "express";
import { db, lectureNotesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const notes = await db
    .select({
      id: lectureNotesTable.id,
      lectureNumber: lectureNotesTable.lectureNumber,
      topic: lectureNotesTable.topic,
      content: lectureNotesTable.content,
    })
    .from(lectureNotesTable)
    .orderBy(lectureNotesTable.lectureNumber);
  return res.json(notes);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const [note] = await db
    .select()
    .from(lectureNotesTable)
    .where(eq(lectureNotesTable.id, id))
    .limit(1);
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }
  return res.json(note);
});

export default router;
