import {
  pgTable, serial, text, integer, boolean, timestamp, jsonb, unique, real
} from "drizzle-orm/pg-core";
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
  /** BKT knowledge probability at the time of this attempt (0.0 – 1.0) */
  pKnow: real("p_know"),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

/** Stores the live session state per student per module so progress is resumed on any device. */
export const studentProgressTable = pgTable("student_progress", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => studentsTable.id),
  moduleId: text("module_id").notNull(),
  questionIndex: integer("question_index").notNull().default(0),
  score: integer("score").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  totalQuestions: integer("total_questions").notNull().default(0),
  /** StoredPendingCheck[] serialised as JSONB */
  pendingChecks: jsonb("pending_checks").notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  unique("student_module_unique").on(t.studentId, t.moduleId),
]);

/**
 * BKT (Bayesian Knowledge Tracing) state per student per concept.
 * pKnow is the posterior probability that the student has mastered the concept.
 */
export const studentConceptKnowledgeTable = pgTable("student_concept_knowledge", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => studentsTable.id),
  conceptTag: text("concept_tag").notNull(),
  /** BKT posterior probability of knowledge (0.0 – 1.0) */
  pKnow: real("p_know").notNull().default(0.3),
  /** Total answer events used to build this estimate */
  attempts: integer("attempts").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  unique("student_concept_unique").on(t.studentId, t.conceptTag),
]);

export const insertAttemptSchema = createInsertSchema(studentAttemptsTable).omit({
  id: true,
  completedAt: true,
});

export type Student = typeof studentsTable.$inferSelect;
export type InsertAttempt = z.infer<typeof insertAttemptSchema>;
export type StudentProgress = typeof studentProgressTable.$inferSelect;
export type StudentConceptKnowledge = typeof studentConceptKnowledgeTable.$inferSelect;
