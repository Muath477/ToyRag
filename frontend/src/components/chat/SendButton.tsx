import Icon from "../shell/Icon";

type SendButtonProps = { busy: boolean; away: boolean; onStop: () => void };

export default function SendButton({ busy, away, onStop }: SendButtonProps) {
  if (busy || away) {
    return (
      <button key="stop" type="button" className="send-button" aria-label="وقّف الرد" title="وقّف الرد" onClick={onStop}>
        <Icon name="stop" />
      </button>
    );
  }
  return (
    <button key="send" id="send-button" className="send-button" type="submit" aria-label="أرسل" title="أرسل">
      <Icon name="send" />
    </button>
  );
}
