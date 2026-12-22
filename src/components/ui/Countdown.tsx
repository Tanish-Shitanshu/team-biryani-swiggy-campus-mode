"use client";

import React, { useEffect, useState } from "react";

export function Countdown({
  closesAt,
  className = "",
  onExpire,
}: {
  closesAt: string;
  className?: string;
  onExpire?: () => void;
}) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.floor((new Date(closesAt).getTime() - Date.now()) / 1000))
  );

  useEffect(() => {
    const tick = () => {
      const secs = Math.max(0, Math.floor((new Date(closesAt).getTime() - Date.now()) / 1000));
      setRemaining(secs);
      if (secs === 0 && onExpire) onExpire();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [closesAt, onExpire]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  return (
    <span className={`font-mono tabular-nums font-black ${className}`}>
      {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
    </span>
  );
}
