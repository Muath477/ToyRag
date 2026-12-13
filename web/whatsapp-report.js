const reportList = document.getElementById("report-list");
const noReport = document.getElementById("no-report");
const timeFormat = new Intl.DateTimeFormat("ar-SA-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });

function addLine(item, label, text) {
  const line = document.createElement("p");
  const name = document.createElement("span");
  name.className = "report-label";
  name.textContent = label;
  line.append(name, text);
  item.append(line);
}

function makeReportHead(entry) {
  const head = document.createElement("div");
  head.className = "report-head";
  const name = document.createElement("strong");
  name.textContent = entry.chat_name || entry.chat_id.split("@")[0];
  const time = document.createElement("time");
  time.dateTime = entry.time;
  time.textContent = timeFormat.format(new Date(entry.time));
  const state = document.createElement("span");
  state.className = entry.sent ? "report-sent" : "report-failed";
  state.textContent = entry.sent ? "انرسل" : "ما انرسل";
  head.append(name, time, state);
  return head;
}

function addReportRow(entry) {
  const item = document.createElement("li");
  item.append(makeReportHead(entry));
  addLine(item, "رسالته: ", entry.their_message);
  addLine(item, "الرد: ", entry.reply);
  if (entry.problem) {
    addLine(item, "السبب: ", entry.problem);
  }
  reportList.append(item);
}

export async function loadReport() {
  const response = await fetch("/api/whatsapp/report");
  const report = response.ok ? await response.json() : [];
  reportList.innerHTML = "";
  noReport.hidden = report.length > 0;
  report.forEach(addReportRow);
}
