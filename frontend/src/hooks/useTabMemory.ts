import { useEffect, useState } from "react";

export function useTabMemory<Value>(key: string, empty: Value) {
  const [value, setValue] = useState<Value>(() => JSON.parse(sessionStorage.getItem(key) || "null") ?? empty);
  useEffect(() => sessionStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue] as const;
}
