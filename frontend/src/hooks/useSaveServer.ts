import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ServerError } from "../api/client";
import { getServerStates } from "../api/mcpServers";
import { savedText } from "../words/mcpWords";

export type SaveResult = { text: string; isProblem: boolean; isTaken: boolean };

const NOTHING_YET: SaveResult = { text: "", isProblem: false, isTaken: false };

async function readSaved(request: Promise<{ name: string }>, title?: string): Promise<SaveResult> {
  try {
    const { name } = await request;
    const states = await getServerStates().catch(() => null);
    return { ...NOTHING_YET, text: savedText(title || name, states?.[name]) };
  } catch (problem) {
    const isTaken = problem instanceof ServerError && problem.status === 409;
    return { text: (problem as Error).message, isProblem: true, isTaken };
  }
}

export function useSaveServer() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(NOTHING_YET);
  const save = async (request: Promise<{ name: string }>, title?: string) => {
    setSaving(true);
    setResult(NOTHING_YET);
    const answer = await readSaved(request, title);
    setResult(answer);
    setSaving(false);
    if (!answer.isProblem) queryClient.invalidateQueries({ queryKey: ["mcp-servers"] });
    return !answer.isProblem;
  };
  return { saving, result, save };
}
