import Icon from "../shell/Icon";

export default function JumpButton({ waiting, onJump }: { waiting: boolean; onJump: () => void }) {
  return (
    <button type="button" className="jump-button" onClick={onJump}>
      <Icon name="down" />
      {waiting ? "الموديل ينتظر إذنك" : "انزل لآخر الرد"}
    </button>
  );
}
