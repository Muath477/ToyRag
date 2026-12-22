import Icon from "../shell/Icon";

export default function SendButton({ busy, onStop }: { busy: boolean; onStop: () => void }) {
  if (busy) {
    return (
      <button key="stop" type="button" className="send-button" aria-label="وقّف الرد" title="وقّف الرد" onClick={onStop}>
        <Icon name="stop" />
      </button>
    );
  }
  return (
    <button key="send" id="send-button" className="send-button" type="submit" aria-label="أرسل">
      <Icon name="send" />
    </button>
  );
}
