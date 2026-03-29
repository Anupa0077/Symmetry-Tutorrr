import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studentAttemptsTable = pgTable("student_attempts", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => studentsTable.id),
  questionId: integer("question_id").notNull(),
  moduleId: text("module_id").notNull(),
  hintsUsed: integer("hints_used").notNull().default(0),
  wrongTrials: integer("wrong_trials").notNull().default(0),
  explanationUsed: boolean("explanation_used").notNull().default(false),
  masteryStatus: text("mastery_status"),
  misconceptionTag: text("misconception_tag"),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

export const insertAttemptSchema = createInsertSchema(studentAttemptsTable).omit({
  id: true,
  completedAt: true,
});

export type Student = typeof studentsTable.$inferSelect;
export type InsertAttempt = z.infer<typeof insertAttemptSchema>;
