const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;
const LINE_KINDS = [
  { kind: "fence", pattern: /^\s*```/ },
  { kind: "heading", pattern: /^\s*#{1,4}\s+(.*)$/ },
  { kind: "bullet", pattern: /^\s*[-*•]\s+(.*)$/ },
  { kind: "number", pattern: /^\s*\d+[.)]\s+(.*)$/ },
  { kind: "empty", pattern: /^\s*$/ },
];

function makeInlinePiece(piece) {
  const isBold = piece.length > 4 && piece.startsWith("**") && piece.endsWith("**");
  const isCode = piece.length > 2 && piece.startsWith("`") && piece.endsWith("`");
  if (!isBold && !isCode) {
    return piece;
  }
  const element = document.createElement(isBold ? "strong" : "code");
  element.textContent = isBold ? piece.slice(2, -2) : piece.slice(1, -1);
  if (isCode) {
    element.dir = "ltr";
  }
  return element;
}

function addInlineText(holder, text) {
  const pieces = text.split(INLINE_PATTERN).filter(Boolean);
  holder.append(...pieces.map(makeInlinePiece));
}

function readLine(line) {
  for (const lineKind of LINE_KINDS) {
    const found = line.match(lineKind.pattern);
    if (found) {
      return { kind: lineKind.kind, text: found[1] || "" };
    }
  }
  return { kind: "text", text: line };
}

function addListItem(state, listTag, text) {
  if (!state.list || state.list.tagName !== listTag) {
    state.list = document.createElement(listTag);
    state.holder.append(state.list);
  }
  const item = document.createElement("li");
  item.dir = "auto";
  addInlineText(item, text);
  state.list.append(item);
  state.paragraph = null;
}

function addParagraphLine(state, text) {
  if (state.paragraph) {
    state.paragraph.append(document.createElement("br"));
  } else {
    state.paragraph = document.createElement("p");
    state.paragraph.dir = "auto";
    state.holder.append(state.paragraph);
  }
  addInlineText(state.paragraph, text);
  state.list = null;
}

function startBlock(state, tagName) {
  const block = document.createElement(tagName);
  state.holder.append(block);
  state.list = null;
  state.paragraph = null;
  return block;
}

function addCodeLine(state, line) {
  if (readLine(line).kind === "fence") {
    state.code = null;
    return;
  }
  const code = state.code;
  code.textContent = code.textContent ? `${code.textContent}\n${line}` : line;
}

function startCode(state) {
  const block = startBlock(state, "pre");
  block.dir = "ltr";
  state.code = document.createElement("code");
  block.append(state.code);
}

function addLine(state, line) {
  if (state.code) {
    addCodeLine(state, line);
    return;
  }
  const { kind, text } = readLine(line);
  if (kind === "fence") {
    startCode(state);
  } else if (kind === "heading") {
    addInlineText(startBlock(state, "h3"), text);
  } else if (kind === "bullet" || kind === "number") {
    addListItem(state, kind === "bullet" ? "UL" : "OL", text);
  } else if (kind === "empty") {
    state.list = null;
    state.paragraph = null;
  } else {
    addParagraphLine(state, text);
  }
}

export function showMarkdown(holder, markdownText) {
  holder.replaceChildren();
  const state = { holder, list: null, paragraph: null, code: null };
  for (const line of markdownText.split("\n")) {
    addLine(state, line);
  }
}
