const fileDialog = document.getElementById("file-dialog");
const fileTitle = document.getElementById("file-title");
const fileContent = document.getElementById("file-content");

export async function openPluginFile(pluginName, filePath) {
  fileTitle.textContent = filePath;
  fileContent.textContent = "...";
  fileDialog.showModal();
  const fileAddress = `/api/plugins/${encodeURIComponent(pluginName)}/file`;
  const response = await fetch(`${fileAddress}?path=${encodeURIComponent(filePath)}`);
  if (response.ok) {
    const answer = await response.json();
    fileContent.textContent = answer.content;
  } else {
    fileContent.textContent = "ما أقدر أعرض هذا الملف، غالبا مو ملف نص أو كبير مرة.";
  }
}

document.getElementById("close-file").addEventListener("click", () => fileDialog.close());
fileDialog.addEventListener("click", (event) => {
  if (event.target === fileDialog) {
    fileDialog.close();
  }
});
