import Icon from "../shell/Icon";

export default function PluginTile({ size }: { size: "small" | "big" }) {
  return <span className={`plugin-tile ${size}`}><Icon name="plugin" /></span>;
}
