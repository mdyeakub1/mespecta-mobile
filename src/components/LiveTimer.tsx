import { useEffect, useState } from "react";
import { Circle } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { getActiveSeconds, getPausedSeconds, getTotalSeconds } from "@/lib/timer";
import type { Production } from "@/types/domain";

export function LiveTimer({ production, compact = false }: { production: Production; compact?: boolean }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeSeconds = getActiveSeconds(production, now);
  const pausedSeconds = getPausedSeconds(production.pauseHistory, now);
  const totalSeconds = getTotalSeconds(production, now);
  const running = production.status === "active" || production.status === "in_progress";

  if (compact) {
    return <span className="font-mono text-sm font-bold text-slate-900">{formatDuration(activeSeconds)}</span>;
  }

  return (
    <div className="rounded-3xl bg-slate-950 p-5 text-white shadow-native">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Circle className={running ? "fill-emerald-400 text-emerald-400 animate-pulse" : "fill-orange-400 text-orange-400"} size={12} />
          {running ? "Running" : production.status === "paused" ? "Paused" : "Completed"}
        </div>
        <span className="text-xs font-semibold text-slate-300">Backend-driven</span>
      </div>
      <div className="mt-5 font-mono text-5xl font-black tracking-normal">{formatDuration(activeSeconds)}</div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="text-slate-300">Total</p>
          <p className="mt-1 font-mono font-bold">{formatDuration(totalSeconds)}</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="text-slate-300">Paused</p>
          <p className="mt-1 font-mono font-bold">{formatDuration(pausedSeconds)}</p>
        </div>
      </div>
    </div>
  );
}
