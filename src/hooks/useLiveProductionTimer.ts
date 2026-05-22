import { useEffect, useMemo, useState } from "react";
import { formatDuration, secondsBetween } from "@/shared/time";
import type { Production } from "@/types";

export function useLiveProductionTimer(
  production?: Pick<
    Production,
    "status" | "startedAt" | "completedAt" | "activeSeconds" | "pauseSeconds" | "pausedAt" | "totalWorkingHours" | "activeStartTime" | "workLogs"
  >,
) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (production?.status !== "active" && production?.status !== "in_progress") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [production?.status]);

  const seconds = useMemo(() => {
    if (!production?.startedAt) return 0;
    const workLogSeconds = production.workLogs?.reduce((total, log) => {
      if (typeof log.hoursWorked === "number") return total + Math.round(log.hoursWorked * 3600);
      if (log.startTime && log.endTime) return total + secondsBetween(log.startTime, log.endTime);
      return total;
    }, 0);
    const openWorkLog = production.workLogs?.find((log) => log.startTime && !log.endTime);

    if (typeof workLogSeconds === "number" && production.workLogs?.length) {
      if ((production.status === "active" || production.status === "in_progress") && openWorkLog?.startTime) {
        return workLogSeconds + secondsBetween(openWorkLog.startTime, new Date(now).toISOString());
      }
      return workLogSeconds;
    }

    const savedSeconds =
      typeof production.activeSeconds === "number"
        ? production.activeSeconds
        : typeof production.totalWorkingHours === "number"
          ? Math.round(production.totalWorkingHours * 3600)
          : undefined;

    if (production.status !== "active" && production.status !== "in_progress") {
      return savedSeconds ?? 0;
    }

    const runningFrom = production.activeStartTime ?? production.startedAt;
    const total = secondsBetween(runningFrom, production.completedAt ?? new Date(now).toISOString());
    const paused = production.pauseSeconds ?? 0;
    return Math.max(0, (savedSeconds ?? 0) + total - paused);
  }, [now, production]);

  return {
    seconds,
    display: formatDuration(seconds),
  };
}
