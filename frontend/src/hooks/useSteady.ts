import { useCallback, useLayoutEffect, useRef } from "react";

export function useSteady<Values extends unknown[], Result>(action: (...values: Values) => Result) {
  const latest = useRef(action);
  useLayoutEffect(() => {
    latest.current = action;
  });
  return useCallback((...values: Values) => latest.current(...values), []);
}
