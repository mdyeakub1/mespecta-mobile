import type { PauseWindow, Production } from "@/types/domain";

function secondsBetween(start: string, end: string | number) {
  return Math.max(0, Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000));
}

export function getPausedSeconds(pauseHistory: PauseWindow[], now = Date.now()) {
  return pauseHistory.reduce((total, pause) => {
    const end = pause.resumedAt ?? now;
    return total + secondsBetween(pause.pausedAt, end);
  }, 0);
}

export function getTotalSeconds(production: Production, now = Date.now()) {
  const end = production.completedAt ?? now;
  return secondsBetween(production.startedAt, end);
}

export function getActiveSeconds(production: Production, now = Date.now()) {
  return Math.max(0, getTotalSeconds(production, now) - getPausedSeconds(production.pauseHistory, now));
}
