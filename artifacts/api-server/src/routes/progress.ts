import { Router, type IRouter } from "express";
import { db, studentProgressTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

/** GET /api/students/:id/progress  — fetch all module progress for a student */
router.get("/students/:id/progress", async (req, res) => {
  const studentId = parseInt(req.params.id ?? "0", 10);
  if (!studentId) {
    res.status(400).json({ error: "Invalid student id." });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(studentProgressTable)
      .where(eq(studentProgressTable.studentId, studentId));
    res.json({ progress: rows });
  } catch {
    res.status(500).json({ error: "Failed to fetch progress." });
  }
});

/** POST /api/progress  — upsert a module's session state */
router.post("/progress", async (req, res) => {
  const { studentId, moduleId, questionIndex, score, completed, totalQuestions, pendingChecks } =
    req.body as {
      studentId?: number;
      moduleId?: string;
      questionIndex?: number;
      score?: number;
      completed?: boolean;
      totalQuestions?: number;
      pendingChecks?: unknown[];
    };

  if (!studentId || !moduleId) {
    res.status(400).json({ error: "studentId and moduleId are required." });
    return;
  }

  try {
    const existing = await db
      .select({ id: studentProgressTable.id })
      .from(studentProgressTable)
      .where(
        and(
          eq(studentProgressTable.studentId, studentId),
          eq(studentProgressTable.moduleId, moduleId)
        )
      )
      .limit(1);

    const payload = {
      studentId,
      moduleId,
      questionIndex: questionIndex ?? 0,
      score: score ?? 0,
      completed: completed ?? false,
      totalQuestions: totalQuestions ?? 0,
      pendingChecks: pendingChecks ?? [],
      updatedAt: new Date(),
    };

    if (existing.length > 0) {
      const [row] = await db
        .update(studentProgressTable)
        .set(payload)
        .where(eq(studentProgressTable.id, existing[0].id))
        .returning();
      res.json({ progress: row });
    } else {
      const [row] = await db
        .insert(studentProgressTable)
        .values(payload)
        .returning();
      res.status(201).json({ progress: row });
    }
  } catch (err) {
    res.status(500).json({ error: "Failed to save progress." });
  }
});

export default router;
