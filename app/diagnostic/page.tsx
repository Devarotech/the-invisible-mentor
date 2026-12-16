"use client";
import { leave } from "@/app/account/actions";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { questions } from "@/lib/questions";
import { useLearning } from "@/lib/useLearning";
export default function Diagnostic() {
  const router = useRouter();
  const { data, failure } = useLearning();
  const profile = data?.profile;
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const visibleQuestions = useMemo(() => {
    if (!profile) return [];
    return questions.filter((question) =>
      profile.subjects.includes(question.subject),
    );
  }, [profile]);

  if (!profile) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        {failure || "Preparing your diagnostic..."}
      </main>
    );
  }

  if (!visibleQuestions.length) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-2xl font-bold">One more step</h1>
          <p className="mt-2 text-slate-400">
            This first diagnostic needs a supported core subject. We’ll expand
            the assessment bank as we build the learning engine.
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 rounded-full bg-blue-600 px-5 py-3 font-semibold"
          >
            Return home
          </button>
        </div>
      </main>
    );
  }

  const question = visibleQuestions[current];

  function choose(option: string) {
    setAnswers((old) => ({ ...old, [current]: option }));
  }

  async function finish() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: visibleQuestions.map((item, index) => ({
            subject: item.subject,
            topicId: item.topicId,
            answer: answers[index],
          })),
        }),
      });

      if (response.status === 401) return router.replace("/account");
      if (response.status === 409) return router.replace("/dashboard");
      if (!response.ok) throw new Error();
      setResult(await response.json());
    } catch {
      setError("Could not save. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }
  if (result) {
    const score = result.score;
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <div className="mx-auto max-w-2xl pt-12">
          <form action={leave}>
            <button className="float-right underline">Sign out</button>
          </form>
          <CheckCircle2 className="text-emerald-400" size={44} />
          <p className="mt-6 text-sm text-blue-400">DIAGNOSTIC COMPLETE</p>
          <h1 className="mt-2 text-4xl font-black">
            Nice start, {profile.name}.
          </h1>
          <p className="mt-4 text-slate-400">
            You answered {score} of {visibleQuestions.length} correctly. This is
            only a baseline — the mentor will keep learning from your practice.
          </p>
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-semibold"
          >
            See my learning plan <ArrowRight size={18} />
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-2xl pt-8 sm:pt-16">
        <form action={leave}>
          <button className="float-right underline">Sign out</button>
        </form>
        <p className="text-sm text-slate-400">Diagnostic · {profile.exam}</p>
        <div className="mt-3 h-2 rounded-full bg-white/10">
          <div
            className="h-2 rounded-full bg-blue-500 transition-all"
            style={{
              width: `${((current + 1) / visibleQuestions.length) * 100}%`,
            }}
          />
        </div>

        <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-7 sm:p-9">
          <span className="text-sm font-medium text-blue-400">
            {question.subject}
          </span>
          <h1 className="mt-3 text-2xl font-bold leading-tight">
            {question.question}
          </h1>

          <div className="mt-8 grid gap-3">
            {question.options.map((option) => {
              const selected = answers[current] === option;
              return (
                <button
                  key={option}
                  disabled={busy}
                  onClick={() => choose(option)}
                  className={`rounded-2xl border p-4 text-left transition ${selected ? "border-blue-500 bg-blue-500/10" : "border-white/10 hover:border-white/30"}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <p role="alert">{error}</p>
          <div className="mt-8 flex justify-end">
            <button
              disabled={busy || !answers[current]}
              onClick={() =>
                current === visibleQuestions.length - 1
                  ? finish()
                  : setCurrent((value) => value + 1)
              }
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              {current === visibleQuestions.length - 1
                ? "Finish diagnostic"
                : "Next"}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
