import Icon from "../shell/Icon";
import { useVoiceNote } from "../../hooks/useVoiceNote";

const VOICE_PLACE = "التسجيل يروح لـ Groq أو OpenAI";

type VoiceButtonProps = { modelId: string; onText: (text: string) => void };

export default function VoiceButton({ modelId, onText }: VoiceButtonProps) {
  const note = useVoiceNote(modelId, onText);
  const label = note.recording ? "أوقف التسجيل" : `سجّل صوتك (${VOICE_PLACE})`;
  const said = note.recording ? VOICE_PLACE : note.writing ? "أكتب اللي قلته..." : note.problem;
  const recordingMark = note.recording ? "yes" : undefined;
  return (
    <span className="voice-slot">
      <button type="button" className="voice-button" data-recording={recordingMark} aria-label={label}
        title={label} disabled={note.writing} onClick={note.recording ? note.stop : note.start}>
        <Icon name={note.recording ? "stop" : "mic"} />
      </button>
      {said && <span className="voice-note" role="status">{said}</span>}
    </span>
  );
}
