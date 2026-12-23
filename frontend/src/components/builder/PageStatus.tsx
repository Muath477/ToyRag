import IconButton from "../shell/IconButton";

export default function PageStatus({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="page-status" role="status">
      {text && <p>{text}</p>}
      {text && <IconButton icon="close" label="أخفِ الرسالة" onClick={onClose} />}
    </div>
  );
}
