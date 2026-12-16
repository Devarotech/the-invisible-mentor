import { current } from "@/lib/student";
import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  studentSubjects,
  subjects,
  topicMastery,
  topics,
} from "@/lib/db/schema";
import {
  rankLearningPriorities,
  buildDailyPlan,
  type TopicMastery,
} from "@/lib/learning/mastery";

export async function GET(request: Request) {
  try {
    const profile = await current(request);
    if (profile instanceof Response) return profile;
    const {
      studentId,
      exam,
      minutes,
      name,
      goal,
      subjects: chosen,
      baseline,
    } = profile;
    const db = getDb();
    const selectedSubjects = await db
      .select({ id: subjects.id })
      .from(studentSubjects)
      .innerJoin(subjects, eq(studentSubjects.subjectId, subjects.id))
      .where(
        and(
          eq(studentSubjects.studentId, studentId),
          eq(studentSubjects.exam, exam),
        ),
      );
    const subjectIds = selectedSubjects.map((subject) => subject.id);
    const masteryRows = subjectIds.length
      ? await db
          .select({
            subject: subjects.name,
            topic: topics.title,
            score: topicMastery.score,
            level: topicMastery.level,
            attempts: topicMastery.attempts,
            correct: topicMastery.correct,
            recentAccuracy: topicMastery.recentAccuracy,
          })
          .from(topicMastery)
          .innerJoin(topics, eq(topicMastery.topicId, topics.id))
          .innerJoin(subjects, eq(topics.subjectId, subjects.id))
          .where(
            and(
              eq(topicMastery.studentId, studentId),
              eq(topicMastery.exam, exam as "JAMB" | "WAEC" | "NECO"),
              inArray(topics.subjectId, subjectIds),
            ),
          )
      : [];

    const tracked: TopicMastery[] = masteryRows.map((row) => ({
      subject: row.subject,
      topic: row.topic,
      score: row.score,
      level: row.level,
      attempts: row.attempts,
      correct: row.correct,
      recentAccuracy: row.recentAccuracy,
    }));

    const priorities = rankLearningPriorities(tracked);
    const availableMinutes = minutes ?? 30;
    const plan = buildDailyPlan(priorities, availableMinutes);

    return NextResponse.json(
      {
        profile: { name, goal, exam, subjects: chosen },
        baseline,
        mastery: tracked,
        priorities,
        dailyPlan: plan,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load the learning dashboard." },
      { status: 500 },
    );
  }
}
