import Icon from "./Icon";

type IconButtonProps = { icon: string; label: string; onClick?: () => void; className?: string };

export default function IconButton({ icon, label, onClick, className = "" }: IconButtonProps) {
  return (
    <button type="button" className={`icon-button ${className}`.trim()} aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}
