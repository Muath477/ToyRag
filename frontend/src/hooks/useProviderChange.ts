import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useProviderChange() {
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState("");
  const finish = (change: Promise<unknown>) => {
    setProblem("");
    change.catch((failure: Error) => setProblem(failure.message)).finally(() => {
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      queryClient.invalidateQueries({ queryKey: ["chat-models"] });
    });
  };
  return { problem, finish };
}
