import { useEffect, useState } from "react";

const SLOW_SECONDS = 15;

export function useWaitText(startedAt: number, waiting: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waiting]);
  if (!waiting) return "";
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  const slowNote = seconds >= SLOW_SECONDS ? " · لسه شغّال، الموديل يقرأ طلبك" : "";
  return `يجهّز الرد ${seconds} ث${slowNote}`;
}
