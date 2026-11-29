"use client";

import { useEffect, useState } from "react";
import type { WeeklyActivity } from "../types";
import { getCurrentWeekStart, moveWeek } from "../week-utils";

export function useWeeklyActivity() {
  const [week, setWeek] = useState(getCurrentWeekStart);
  const [data, setData] = useState<WeeklyActivity | null>(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(`/api/admin/activity?weekStart=${week}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.error ?? "Failed to load activity");
        }

        if (!controller.signal.aborted) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      }
    }

    void load();

    const interval = setInterval(() => {
      void load();
    }, 60_000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [week, refreshKey]);

  function changeWeek(offset: number) {
    setData(null);
    setError("");
    setWeek((current) => moveWeek(current, offset));
  }

  return {
    week,
    data,
    error,
    changeWeek,
    refresh: () => setRefreshKey((value) => value + 1),
  };
}
