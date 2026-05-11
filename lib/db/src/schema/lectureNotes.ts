import { pgTable, serial, integer, text } from "drizzle-orm/pg-core";

export const lectureNotesTable = pgTable("lecture_notes", {
  id: serial("id").primaryKey(),
  lectureNumber: integer("lecture_number").notNull().unique(),
  topic: text("topic").notNull(),
  content: text("content").notNull(),
});

export type LectureNote = typeof lectureNotesTable.$inferSelect;
