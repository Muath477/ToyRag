import { Link } from "react-router";

export default function Brand() {
  return (
    <Link className="brand" to="/" reloadDocument>
      <img src="/static/brand/toyrag-mark.svg" alt="" width="30" height="30" />
      <span className="wordmark" dir="ltr">toyrag<span className="slash">/</span></span>
    </Link>
  );
}
