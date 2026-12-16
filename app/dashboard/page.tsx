"use client";

import { useLearning } from "@/lib/useLearning";
import { leave } from "@/app/account/actions";
import Link from "next/link";
import { BrainCircuit, CalendarDays, Target } from "lucide-react";

export default function Dashboard() {
  const { data: learning, failure } = useLearning();
  if (!learning)
    return <main className="p-8">{failure || "Loading your dashboard…"}</main>;
  const { profile, baseline } = learning;
  const score = Math.round((100 * baseline.score) / baseline.total);
  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-bold">
            The Invisible Mentor<span className="text-blue-600">.</span>
          </Link>
          <form action={leave}>
            <button className="underline">Sign out</button>
          </form>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <p className="text-sm font-medium text-blue-600">
          YOUR LEARNING CENTRE
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">
          Welcome, {profile.name} 👋
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Your mentor is starting with what we know about you and will refine
          the plan as you learn.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-950 p-6 text-white">
            <BrainCircuit className="text-blue-400" />
            <p className="mt-6 text-sm text-slate-400">Diagnostic baseline</p>
            <p className="mt-1 text-3xl font-black">{score}%</p>
            <p className="mt-2 text-sm text-slate-400">
              {profile.exam} · {baseline.score} of {baseline.total} correct
            </p>
          </div>

          <div className="rounded-3xl border bg-white p-6">
            <Target className="text-blue-600" />
            <p className="mt-6 text-sm text-slate-500">Subjects tracked</p>
            <p className="mt-1 text-3xl font-black">
              {profile.subjects.length}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {profile.subjects.join(" · ")}
            </p>
          </div>

          <div className="rounded-3xl border bg-white p-6">
            <CalendarDays className="text-blue-600" />
            <p className="mt-6 text-sm text-slate-500">Next action</p>
            <p className="mt-1 text-xl font-black">
              {learning?.dailyPlan[0]?.topic ?? "No activity available"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Your next activity is ranked from the learning data we have so
              far.
            </p>
          </div>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border bg-white p-7">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Focus next
            </p>
            <div className="mt-5 space-y-3">
              {learning?.priorities.slice(0, 3).map((item) => (
                <div
                  key={`${item.subject}-${item.topic}`}
                  className="rounded-2xl bg-slate-50 p-4"
                >
                  <p className="font-bold">{item.topic}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.subject} · {item.score}% on this short quiz ·{" "}
                    {item.reason}
                  </p>
                </div>
              ))}
              {!learning && (
                <p className="text-slate-500">
                  Loading your personalized priorities…
                </p>
              )}
              {learning?.priorities.length === 0 && (
                <p className="text-slate-500">
                  Complete more diagnostic and practice questions to unlock
                  topic priorities.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border bg-white p-7">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Today’s plan
            </p>
            <div className="mt-5 space-y-3">
              {learning?.dailyPlan.map((item, index) => (
                <div
                  key={`${item.subject}-${item.topic}-${index}`}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"
                >
                  <div>
                    <p className="font-bold">{item.topic}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.mode}</p>
                  </div>
                  <span className="font-bold text-blue-600">
                    {item.minutes}m
                  </span>
                </div>
              ))}
              {!learning && (
                <p className="text-slate-500">Building your plan…</p>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border bg-white p-7">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Your goal
          </p>
          <p className="mt-3 text-lg text-slate-700">{profile.goal}</p>
        </section>
      </div>
    </main>
  );
}
