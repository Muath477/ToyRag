import { useRef, useState } from "react";
import { recordClip } from "../helpers/voiceClip";
import { NO_MIC, useVoiceTyping } from "./useVoiceTyping";

export function useVoiceNote(modelId: string, onText: (text: string) => void) {
  const [recording, setRecording] = useState(false);
  const typing = useVoiceTyping(modelId, onText);
  const recorder = useRef<MediaRecorder | null>(null);
  const start = async () => {
    typing.setProblem("");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) return typing.setProblem(NO_MIC);
    recorder.current = recordClip(stream, typing.writeItOut);
    setRecording(true);
  };
  const stop = () => {
    recorder.current?.stop();
    recorder.current = null;
    setRecording(false);
  };
  return { recording, writing: typing.writing, problem: typing.problem, start, stop };
}
