import { pgTable, serial, integer, text, uniqueIndex } from "drizzle-orm/pg-core";

export const lectureNotesTable = pgTable("lecture_notes", {
  id: serial("id").primaryKey(),
  course: text("course").notNull().default("cs50p"),
  lectureNumber: integer("lecture_number").notNull(),
  topic: text("topic").notNull(),
  content: text("content").notNull(),
}, (t) => [
  uniqueIndex("lecture_notes_course_number_idx").on(t.course, t.lectureNumber),
]);

export type LectureNote = typeof lectureNotesTable.$inferSelect;
