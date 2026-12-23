import { useEffect, useState } from "react";
import { getLoginOptions, type LoginOptions } from "../api/auth";

export function useLoginOptions() {
  const [options, setOptions] = useState<LoginOptions>({ google: false });
  useEffect(() => {
    getLoginOptions().then(setOptions, () => setOptions({ google: false }));
  }, []);
  return options;
}
