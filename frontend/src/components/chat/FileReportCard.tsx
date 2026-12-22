import Icon from "../shell/Icon";
import type { FileReport } from "../../chat/chatTypes";

function fileAddress(name: string) {
  return `/api/work-files?name=${encodeURIComponent(name)}`;
}

export default function FileReportCard({ report }: { report: FileReport }) {
  if (report.warning) return <p className="file-report warning" role="alert">{report.warning}</p>;
  return (
    <div className="file-report">
      <p>انحفظ في مجلد العمل <bdi dir="ltr">{report.folder}</bdi></p>
      <ul>
        {report.names.map((name) => (
          <li key={name}>
            <a href={fileAddress(name)} download><Icon name="file" /><bdi dir="ltr">{name}</bdi></a>
          </li>
        ))}
      </ul>
      {report.more > 0 && <p>و{report.more} غيرها</p>}
    </div>
  );
}
