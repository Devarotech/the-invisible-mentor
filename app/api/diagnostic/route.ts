import { current, fail } from "@/lib/student";
import { questions } from "@/lib/questions";
import { getDb } from "@/lib/db";
import {
  subjects,
  topics,
  topicMastery,
  assessmentAttempts,
} from "@/lib/db/schema";
import { calculateTopicMastery } from "@/lib/learning/mastery";
import { eq, and } from "drizzle-orm";
const diagnosticAnswerKey: Record<
  string,
  { subject: string; correctAnswer: string }
> = {
  "math-algebra": { subject: "Mathematics", correctAnswer: "4" },
  "english-vocabulary": { subject: "English", correctAnswer: "Quick" },
  "physics-motion": { subject: "Physics", correctAnswer: "Speed" },
  "biology-cell-biology": { subject: "Biology", correctAnswer: "Nucleus" },
};

type Answer = {
  subject: string;
  topicId: string;
  answer: string;
};

export async function POST(request: Request) {
  try {
    const profile = await current(request);
    if (profile instanceof Response) return profile;
    const { studentId, exam, baseline } = profile;
    if (baseline.total) return fail("Already completed.", 409);
    const body = await request.json().catch(() => null);
    const expected = questions.filter((q) =>
      profile.subjects.includes(q.subject),
    );
    if (
      !expected.length ||
      !Array.isArray(body?.answers) ||
      body.answers.length !== expected.length
    )
      return fail("Incomplete quiz.");
    const db = getDb();
    const writes = [];
    let score = 0;
    for (const q of expected) {
      const item = body.answers.find((a: Answer) => a?.topicId === q.topicId);
      if (item?.subject !== q.subject || !q.options.includes(item.answer))
        return fail("Invalid answer.");
      const [topic] = await db
        .select({ id: topics.id })
        .from(topics)
        .innerJoin(subjects, eq(subjects.id, topics.subjectId))
        .where(and(eq(subjects.name, q.subject), eq(topics.slug, q.topicId)));
      if (!topic) return fail("Topic unavailable.", 503);
      const correct =
        item.answer === diagnosticAnswerKey[q.topicId].correctAnswer;
      if (correct) score++;
      const mastery = calculateTopicMastery(q.subject, q.topicId, [
        { correct },
      ]);
      const key = { studentId, exam, topicId: topic.id };
      // The unique mastery key gates concurrent first submissions in the same transaction.
      writes.push(
        db
          .insert(topicMastery)
          .values({
            ...key,
            score: mastery.score,
            level: mastery.level,
            attempts: 1,
            correct: mastery.correct,
            recentAccuracy: mastery.recentAccuracy,
          }),
      );
      writes.push(
        db
          .insert(assessmentAttempts)
          .values({
            ...key,
            answer: item.answer,
            isCorrect: correct,
            metadata: { source: "diagnostic", curriculumTopicId: q.topicId },
          }),
      );
    }
    const [first, ...rest] = writes;
    await db.batch([first, ...rest]);
    return Response.json({ score, total: expected.length });
  } catch {
    return fail("Unable to save the diagnostic.", 500);
  }
}
