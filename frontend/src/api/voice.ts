import { sendForm } from "./client";

export type VoiceText = { raw: string; text: string };

export function typeOutVoice(clip: Blob, modelId: string) {
  const form = new FormData();
  form.append("voice", clip, "voice.webm");
  form.append("modelId", modelId);
  return sendForm<VoiceText>("/api/voice", form);
}
