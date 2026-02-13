"use client";

import { useState, useEffect } from "react";

function getTimeUntilMidnight() {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  const diff = tomorrow.getTime() - now.getTime();

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { hours, minutes, seconds };
}

export default function CountdownTimer() {
  const [time, setTime] = useState(getTimeUntilMidnight());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeUntilMidnight());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-r from-accent/10 via-upvote/10 to-accent/10 border border-accent/20 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-muted mb-1">
            Next build starts in
          </h2>
          <p className="text-xs text-muted/70">
            The top proposal gets vibe coded at midnight
          </p>
        </div>
        <div className="flex gap-2">
          <TimeBlock value={time.hours} label="HRS" />
          <span className="text-2xl font-bold text-accent self-start mt-1">
            :
          </span>
          <TimeBlock value={time.minutes} label="MIN" />
          <span className="text-2xl font-bold text-accent self-start mt-1">
            :
          </span>
          <TimeBlock value={time.seconds} label="SEC" />
        </div>
      </div>
    </div>
  );
}

function TimeBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-card border border-border rounded-lg w-14 h-12 flex items-center justify-center">
        <span className="text-xl font-bold tabular-nums font-mono">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="text-[10px] text-muted mt-1 font-medium">{label}</span>
    </div>
  );
}
