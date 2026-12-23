import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { uploadFile } from "../api/knowledge";
import { MAX_FILE_SIZE, TOO_BIG } from "../words/knowledgeWords";

export type Upload = { id: string; collectionId: number; file: File; state: "waiting" | "sending" | "done" | "failed"; reason: string };
type UploadResult = Pick<Upload, "state" | "reason">;

function startUpload(collectionId: number, file: File, place: number): Upload {
  return { id: `${Date.now()}-${place}`, collectionId, file, state: "waiting", reason: "" };
}

function isUnfinished(upload: Upload) {
  return upload.state === "waiting" || upload.state === "sending";
}

async function sendFile({ collectionId, file }: Upload): Promise<UploadResult> {
  if (file.size > MAX_FILE_SIZE) return { state: "failed", reason: TOO_BIG };
  return uploadFile(collectionId, file).then(
    () => ({ state: "done", reason: "" }),
    (problem: Error) => ({ state: "failed", reason: problem.message }),
  );
}

export function useUploads() {
  const queryClient = useQueryClient();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const change = (id: string, result: UploadResult) => {
    setUploads((before) => before.map((upload) => (upload.id === id ? { ...upload, ...result } : upload)));
  };
  const send = async (collectionId: number, files: File[]) => {
    const added = files.map((file, place) => startUpload(collectionId, file, place));
    setUploads((before) => [...before.filter((upload) => upload.collectionId !== collectionId || isUnfinished(upload)), ...added]);
    for (const upload of added) {
      change(upload.id, { state: "sending", reason: "" });
      change(upload.id, await sendFile(upload));
      queryClient.invalidateQueries({ queryKey: ["files", collectionId] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    }
  };
  return { uploads, send };
}
