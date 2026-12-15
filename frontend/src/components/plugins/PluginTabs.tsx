import { useState } from "react";
import TabBar, { type TabInfo } from "./TabBar";
import ItemList from "./ItemList";
import FilesView from "./FilesView";
import PluginOverview from "./PluginOverview";
import { sectionItems } from "../../helpers/pluginParts";
import { SECTIONS } from "../../words/pluginWords";
import type { PluginDetails, PluginPart } from "../../api/plugins";

function listTabs(details: PluginDetails, part: PluginPart): TabInfo[] {
  const tabs: TabInfo[] = [{ key: "overview", label: "نظرة عامة" }, { key: "files", label: "الملفات", count: details.files.length }];
  for (const section of SECTIONS) {
    const count = sectionItems(details, part, section).length;
    if (count) tabs.push({ key: section.key, label: section.title, count });
  }
  return tabs;
}

export default function PluginTabs({ details, part }: { details: PluginDetails; part: PluginPart }) {
  const [chosen, setChosen] = useState({ key: "overview", path: "" });
  const openFile = (path: string) => setChosen({ key: "files", path });
  const section = SECTIONS.find((each) => each.key === chosen.key);
  return (
    <div className="tab-holder">
      <TabBar tabs={listTabs(details, part)} chosen={chosen.key} onChoose={(key) => setChosen({ key, path: "" })} />
      <div className="tab-panel" role="tabpanel">
        {chosen.key === "overview" && <PluginOverview part={part} />}
        {chosen.key === "files" && <FilesView key={chosen.path} details={details} startPath={chosen.path} />}
        {section && <ItemList items={sectionItems(details, part, section)} section={section} openFile={openFile} />}
      </div>
    </div>
  );
}
