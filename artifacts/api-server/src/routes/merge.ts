import { Router, type IRouter } from "express";

const router: IRouter = Router();

/**
 * POST /api/session-complete
 *
 * Receives session-end data from the frontend and forwards it to the
 * Grade 7 host merge server (POST /merge/interactions).
 *
 * The host URL is read from MERGE_HOST_URL env var.
 * If not set (e.g., local dev), the merge step is silently skipped.
 *
 * Expected body (matches the host merge API contract):
 * {
 *   student_id, session_id, chapter_id, timestamp, session_status,
 *   correct_answers, wrong_answers, questions_attempted, total_questions,
 *   hints_used, total_hints_embedded, retry_count,
 *   time_spent_seconds, topic_completion_ratio
 * }
 */
router.post("/session-complete", async (req, res) => {
  const payload = req.body;
  const mergeHostUrl = process.env.MERGE_HOST_URL;

  if (!mergeHostUrl) {
    res.json({ ok: true, merged: false, reason: "MERGE_HOST_URL not configured" });
    return;
  }

  try {
    const response = await fetch(`${mergeHostUrl}/merge/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    res.json({ ok: true, merged: true, status: response.status, response: data });
  } catch (err) {
    res.json({ ok: true, merged: false, reason: "Host server unreachable" });
  }
});

export default router;
