import { Router, type IRouter } from "express";
import { db, studentAttemptsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.post("/attempts", async (req, res) => {
  const {
    studentId,
    questionId,
    moduleId,
    hintsUsed,
    wrongTrials,
    explanationUsed,
    masteryStatus,
    misconceptionTag,
  } = req.body as {
    studentId?: number;
    questionId?: number;
    moduleId?: string;
    hintsUsed?: number;
    wrongTrials?: number;
    explanationUsed?: boolean;
    masteryStatus?: string;
    misconceptionTag?: string;
  };

  if (!studentId || questionId == null || !moduleId) {
    res.status(400).json({ error: "studentId, questionId, and moduleId are required." });
    return;
  }

  try {
    const existing = await db
      .select({ id: studentAttemptsTable.id })
      .from(studentAttemptsTable)
      .where(
        and(
          eq(studentAttemptsTable.studentId, studentId),
          eq(studentAttemptsTable.questionId, questionId),
          eq(studentAttemptsTable.moduleId, moduleId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(studentAttemptsTable)
        .set({
          hintsUsed: hintsUsed ?? 0,
          wrongTrials: wrongTrials ?? 0,
          explanationUsed: explanationUsed ?? false,
          masteryStatus: masteryStatus ?? null,
          misconceptionTag: misconceptionTag ?? null,
          completedAt: new Date(),
        })
        .where(eq(studentAttemptsTable.id, existing[0].id))
        .returning();
      res.json({ attempt: updated });
    } else {
      const [attempt] = await db
        .insert(studentAttemptsTable)
        .values({
          studentId,
          questionId,
          moduleId,
          hintsUsed: hintsUsed ?? 0,
          wrongTrials: wrongTrials ?? 0,
          explanationUsed: explanationUsed ?? false,
          masteryStatus: masteryStatus ?? null,
          misconceptionTag: misconceptionTag ?? null,
        })
        .returning();
      res.status(201).json({ attempt });
    }
  } catch (err) {
    res.status(500).json({ error: "Failed to record attempt." });
  }
});

router.get("/students/:id/attempts", async (req, res) => {
  const studentId = parseInt(req.params.id ?? "0", 10);
  if (!studentId) {
    res.status(400).json({ error: "Invalid student id." });
    return;
  }

  try {
    const attempts = await db
      .select()
      .from(studentAttemptsTable)
      .where(eq(studentAttemptsTable.studentId, studentId))
      .orderBy(studentAttemptsTable.completedAt);

    res.json({ attempts });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch attempts." });
  }
});

export default router;
