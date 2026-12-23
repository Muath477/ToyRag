import { useQuery } from "@tanstack/react-query";
import { readOllama } from "../api/settings";

const RETRY_EVERY = 5000;

export function useOllama() {
  return useQuery({
    queryKey: ["ollama"],
    queryFn: readOllama,
    refetchInterval: (query) => (query.state.data?.running ? false : RETRY_EVERY),
  });
}
