import { useState } from "react";
import { typeOutVoice } from "../api/voice";

export const NO_MIC = "ما قدرت أفتح المايك. اسمح للمتصفح يستخدمه.";

export function useVoiceTyping(modelId: string, onText: (text: string) => void) {
  const [writing, setWriting] = useState(false);
  const [problem, setProblem] = useState("");
  const writeItOut = async (clip: Blob) => {
    setWriting(true);
    try {
      const typed = await typeOutVoice(clip, modelId);
      if (typed.text.trim()) onText(typed.text.trim());
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : NO_MIC);
    }
    setWriting(false);
  };
  return { writing, problem, setProblem, writeItOut };
}
