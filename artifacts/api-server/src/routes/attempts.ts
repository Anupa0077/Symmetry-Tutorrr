import { Router, type IRouter } from "express";
import { db, studentAttemptsTable, studentConceptKnowledgeTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { updateBKT, getParams, pKnowToMasteryStatus, pKnowToLabel } from "../bkt";

const router: IRouter = Router();

/** POST /api/attempts — record an attempt and run BKT update */
router.post("/attempts", async (req, res) => {
  const {
    studentId,
    questionId,
    moduleId,
    conceptTag,
    isCorrect,
    hintsUsed,
    wrongTrials,
    explanationUsed,
    misconceptionTag,
  } = req.body as {
    studentId?: number;
    questionId?: number;
    moduleId?: string;
    conceptTag?: string;
    isCorrect?: boolean;
    hintsUsed?: number;
    wrongTrials?: number;
    explanationUsed?: boolean;
    misconceptionTag?: string;
  };

  if (!studentId || questionId == null || !moduleId) {
    res.status(400).json({ error: "studentId, questionId, and moduleId are required." });
    return;
  }

  // ── BKT update ────────────────────────────────────────────────────────────
  let pKnowBefore = 0.3;
  let pKnowAfter  = 0.3;
  let masteryStatus: string | null = null;

  if (conceptTag && typeof isCorrect === "boolean") {
    try {
      // Fetch existing knowledge state (or use prior)
      const [existing] = await db
        .select()
        .from(studentConceptKnowledgeTable)
        .where(
          and(
            eq(studentConceptKnowledgeTable.studentId, studentId),
            eq(studentConceptKnowledgeTable.conceptTag, conceptTag)
          )
        )
        .limit(1);

      const params = getParams(conceptTag);
      pKnowBefore = existing?.pKnow ?? params.pL0;

      // Run BKT update
      pKnowAfter = updateBKT(pKnowBefore, isCorrect, params);
      masteryStatus = pKnowToMasteryStatus(pKnowAfter);

      // Upsert concept knowledge
      if (existing) {
        await db
          .update(studentConceptKnowledgeTable)
          .set({
            pKnow: pKnowAfter,
            attempts: existing.attempts + 1,
            updatedAt: new Date(),
          })
          .where(eq(studentConceptKnowledgeTable.id, existing.id));
      } else {
        await db
          .insert(studentConceptKnowledgeTable)
          .values({
            studentId,
            conceptTag,
            pKnow: pKnowAfter,
            attempts: 1,
          });
      }
    } catch {
      // BKT failure should not block attempt recording
    }
  }

  // ── Save attempt ──────────────────────────────────────────────────────────
  try {
    const existingAttempt = await db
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

    const attemptPayload = {
      hintsUsed: hintsUsed ?? 0,
      wrongTrials: wrongTrials ?? 0,
      explanationUsed: explanationUsed ?? false,
      masteryStatus: masteryStatus,
      misconceptionTag: misconceptionTag ?? null,
      pKnow: pKnowAfter,
      completedAt: new Date(),
    };

    let attempt;
    if (existingAttempt.length > 0) {
      [attempt] = await db
        .update(studentAttemptsTable)
        .set(attemptPayload)
        .where(eq(studentAttemptsTable.id, existingAttempt[0].id))
        .returning();
    } else {
      [attempt] = await db
        .insert(studentAttemptsTable)
        .values({ studentId, questionId, moduleId, ...attemptPayload })
        .returning();
    }

    res.status(existingAttempt.length > 0 ? 200 : 201).json({
      attempt,
      bkt: {
        conceptTag: conceptTag ?? null,
        pKnowBefore: Math.round(pKnowBefore * 100),
        pKnowAfter:  Math.round(pKnowAfter  * 100),
        masteryStatus,
        label: pKnowToLabel(pKnowAfter),
      },
    });
  } catch {
    res.status(500).json({ error: "Failed to record attempt." });
  }
});

/** GET /api/students/:id/attempts — fetch all attempts for a student */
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
  } catch {
    res.status(500).json({ error: "Failed to fetch attempts." });
  }
});

/** GET /api/students/:id/concept-knowledge — fetch all BKT P(L) values for a student */
router.get("/students/:id/concept-knowledge", async (req, res) => {
  const studentId = parseInt(req.params.id ?? "0", 10);
  if (!studentId) {
    res.status(400).json({ error: "Invalid student id." });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(studentConceptKnowledgeTable)
      .where(eq(studentConceptKnowledgeTable.studentId, studentId));
    res.json({ conceptKnowledge: rows });
  } catch {
    res.status(500).json({ error: "Failed to fetch concept knowledge." });
  }
});

export default router;
