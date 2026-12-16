"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
type Learning = {
  profile: { name: string; goal: string; exam: string; subjects: string[] };
  baseline: { score: number; total: number };
  priorities: {
    subject: string;
    topic: string;
    score: number;
    reason: string;
  }[];
  dailyPlan: {
    subject: string;
    topic: string;
    minutes: number;
    mode: string;
  }[];
};
export function useLearning() {
  const [data, setData] = useState<Learning | null>(null);
  const [failure, setFailure] = useState("");
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/student/dashboard", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 503 || response.status === 401) return router.replace("/account");
        if (response.status === 404) return router.replace("/onboarding");
        if (!response.ok) throw new Error();
        const value: Learning = await response.json();
        const target = value.baseline.total ? "/dashboard" : "/diagnostic";
        if (target !== path) return router.replace(target);
        setData(value);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setFailure(
            "Could not load your progress. Refresh to retry or return to the sign-in page.",
          );
      });
    return () => controller.abort();
  }, [router, path]);
  return { data, failure };
}
