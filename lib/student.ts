import { services } from "./services";
import { identity } from "./auth";
import { getDb } from "./db";
import {
  students,
  examPreparations,
  studentSubjects,
  subjects,
  assessmentAttempts,
} from "./db/schema";
import { and, eq, sql } from "drizzle-orm";
export function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}
export async function owner(request?: Request) {
  if (!services()) return fail("Account service unavailable.", 503);
  if (
    request?.method === "POST" &&
    (request.headers.get("origin") !==
      `${process.env.VERCEL ? "https:" : new URL(request.url).protocol}//${request.headers.get("host")}` ||
      request.headers.get("content-type")?.split(";")[0] !== "application/json")
  )
    return fail("Invalid request.", 403);
  const id = await identity();
  return id ?? fail("Sign in first.", 401);
}
export async function current(request?: Request) {
  const id = await owner(request);
  if (typeof id !== "string") return id;
  const db = getDb();
  const [p] = await db
    .select({
      studentId: students.id,
      name: students.displayName,
      goal: students.careerGoal,
      minutes: students.studyAvailabilityMinutes,
      exam: examPreparations.exam,
    })
    .from(students)
    .innerJoin(examPreparations, eq(students.id, examPreparations.studentId))
    .where(and(eq(students.authUserId, id), eq(examPreparations.active, true)))
    .orderBy(examPreparations.createdAt)
    .limit(1);
  if (!p) return fail("Complete onboarding.", 404);
  const selected = await db
    .select({ name: subjects.name })
    .from(studentSubjects)
    .innerJoin(subjects, eq(subjects.id, studentSubjects.subjectId))
    .where(
      and(
        eq(studentSubjects.studentId, p.studentId),
        eq(studentSubjects.exam, p.exam),
      ),
    );
  const [baseline] = await db
    .select({
      total: sql<number>`count(*)::int`,
      score: sql<number>`count(*) filter(where is_correct)::int`,
    })
    .from(assessmentAttempts)
    .where(
      and(
        eq(assessmentAttempts.studentId, p.studentId),
        eq(assessmentAttempts.exam, p.exam),
        sql`metadata->>'source'='diagnostic'`,
      ),
    );
  return { ...p, subjects: selected.map((s) => s.name), baseline };
}
