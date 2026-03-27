import { Router, type IRouter } from "express";
import { createHash } from "crypto";
import { db, studentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "ats_symmetry_salt").digest("hex");
}

router.post("/auth/register", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }
  if (username.trim().length < 2) {
    res.status(400).json({ error: "Username must be at least 2 characters." });
    return;
  }
  if (password.length < 3) {
    res.status(400).json({ error: "Password must be at least 3 characters." });
    return;
  }

  try {
    const existing = await db
      .select({ id: studentsTable.id })
      .from(studentsTable)
      .where(eq(studentsTable.username, username.trim()))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: "Username already taken." });
      return;
    }

    const [student] = await db
      .insert(studentsTable)
      .values({ username: username.trim(), passwordHash: hashPassword(password) })
      .returning({ id: studentsTable.id, username: studentsTable.username, createdAt: studentsTable.createdAt });

    res.status(201).json({ student });
  } catch (err) {
    res.status(500).json({ error: "Registration failed." });
  }
});

router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  try {
    const [student] = await db
      .select()
      .from(studentsTable)
      .where(eq(studentsTable.username, username.trim()))
      .limit(1);

    if (!student || student.passwordHash !== hashPassword(password)) {
      res.status(401).json({ error: "Invalid username or password." });
      return;
    }

    res.json({
      student: { id: student.id, username: student.username, createdAt: student.createdAt },
    });
  } catch (err) {
    res.status(500).json({ error: "Login failed." });
  }
});

export default router;
