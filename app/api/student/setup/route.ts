import { owner, fail } from "@/lib/student";
import { getDb } from "@/lib/db";
import {
  students,
  examPreparations,
  studentSubjects,
  subjects,
  topics,
} from "@/lib/db/schema";
import { curriculumV1, type Exam } from "@/lib/curriculum/model";
import { sql } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const authUserId = await owner(request);
    if (typeof authUserId !== "string") return authUserId;
    const b = await request.json().catch(() => null);
    const exam: Exam = b?.exam;
    if (
      !b ||
      typeof b.name !== "string" ||
      b.name.trim().length < 2 ||
      b.name.length > 50 ||
      typeof b.goal !== "string" ||
      b.goal.trim().length < 3 ||
      b.goal.length > 300 ||
      !["JAMB", "NECO", "WAEC"].includes(exam) ||
      !Array.isArray(b.subjects) ||
      !b.subjects.length ||
      ![15, 30, 45, 60, 90, 120].includes(b.minutes)
    )
      return fail("Check profile fields.");
    const selected = curriculumV1.subjects.filter((s) =>
      b.subjects.includes(s.name),
    );
    if (selected.length !== b.subjects.length)
      return fail("Choose supported subjects.");
    const db = getDb();
    const studentId = crypto.randomUUID();
    const profile = db
      .insert(students)
      .values({
        id: studentId,
        authUserId,
        displayName: b.name.trim(),
        careerGoal: b.goal.trim(),
        studyAvailabilityMinutes: b.minutes,
      });
    const prep = db.insert(examPreparations).values({ studentId, exam });
    const writes = [];
    for (const s of selected) {
      writes.push(
        db
          .insert(subjects)
          .values({ slug: s.id, name: s.name })
          .onConflictDoNothing(),
      );
      const subjectId = sql`(select id from subjects where slug=${s.id})`;
      writes.push(
        db.insert(studentSubjects).values({ studentId, subjectId, exam }),
      );
      for (const t of s.topics) {
        const tid = crypto.randomUUID();
        writes.push(
          db
            .insert(topics)
            .values({
              id: tid,
              subjectId,
              slug: t.id,
              title: t.title,
              description: t.description,
              curriculumVersion: curriculumV1.version,
            })
            .onConflictDoNothing(),
        );
        for (const o of t.subtopics.flatMap((sub) => sub.objectives ?? [])) {
          writes.push(
            db.execute(
              sql`insert into learning_objectives(topic_id,title,description) select id,${o.title},${o.description} from topics where id=${tid}`,
            ),
          );
        }
      }
    }
    await db.batch([profile, prep, ...writes]);
    return Response.json({ ok: true });
  } catch {
    return fail(
      "Profile could not be saved. Check your dashboard before retrying.",
      500,
    );
  }
}
