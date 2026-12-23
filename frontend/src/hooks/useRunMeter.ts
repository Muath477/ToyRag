import { useEffect, useRef, useState } from "react";

export type Run = { running: boolean; seconds: number; letters: number };

const EMPTY: Run = { running: false, seconds: 0, letters: 0 };
const TICK = 250;

function useTicker(running: boolean, read: () => Run, show: (run: Run) => void) {
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => show(read()), TICK);
    return () => clearInterval(timer);
  }, [running]);
}

export function useRunMeter() {
  const [run, setRun] = useState<Run>(EMPTY);
  const startedAt = useRef(0);
  const letters = useRef(0);
  const read = (running: boolean) => ({
    running,
    seconds: (Date.now() - startedAt.current) / 1000,
    letters: letters.current,
  });
  useTicker(run.running, () => read(true), setRun);
  const begin = () => { startedAt.current = Date.now(); letters.current = 0; setRun({ ...EMPTY, running: true }); };
  const grew = (text: string) => { letters.current += text.length; };
  const end = () => setRun((old) => (old.running ? read(false) : old));
  return { run, begin, grew, end, clear: () => setRun(EMPTY) };
}
