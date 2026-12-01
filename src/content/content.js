// only runs on Google search and if "hide" mode is selected
// finds section headings ("AI Overview", "People also ask") and hides divs that contain them

const HIDDEN_CLASS = "ai-hide--hidden";

// content that must stay visible: photos, carosels, questions, movie times, etc
// seeing these stops the crawl from continuing up the DOM tree
const KEEP_VISIBLE = "#tvcap, #tads, #rso, #center_col, #search, #rhs, .MjjYud, [data-rpos], [data-q]";

// sections to hide
const SECTIONS = [
  { texts: ["AI Overview"], keepVisible: KEEP_VISIBLE },
  {
    texts: ["People also ask"],
    keepVisible: "#tvcap, #tads, #rso, #center_col, #search, #rhs, .MjjYud, [data-rpos]",
  },
];

// as a safety net these should never be hidden
const NEVER_HIDE = "html, body, main, [role=main], #main, #cnt, #rcnt, #center_col, #search, #rso";

// a box holding any of these is too big to hide, indicates issue with DOM crawl
const NEVER_HIDE_INSIDE = "#main, #cnt, #rcnt, #center_col, #search, #rso";

let mode = "web";

function showAll() {
  for (const el of document.querySelectorAll(`.${HIDDEN_CLASS}`)) {
    el.classList.remove(HIDDEN_CLASS);
  }
}

function findHeadings(texts) {
  const headings = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      texts.includes(node.nodeValue.trim())
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  while (walker.nextNode()) {
    if (walker.currentNode.parentElement) headings.push(walker.currentNode.parentElement);
  }
  return headings;
}

function holdsKeepVisible(el, keepVisible) {
  return el.matches(keepVisible) || el.querySelector(keepVisible) !== null;
}

function isSafeToHide(box) {
  return !box.matches(NEVER_HIDE) && !box.querySelector(NEVER_HIDE_INSIDE);
}

function findAnswerPanel(heading) {
  const question = heading.closest("[data-q], .related-question-pair");
  if (!question) return null;
  for (const toggle of question.querySelectorAll("[aria-controls]")) {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (panel && panel.contains(heading) && question.contains(panel)) return panel;
  }
  return null;
}

// the largest ancestor of the heading whose parent would also take in other content
function climbToBox(heading, keepVisible) {
  let box = heading;
  while (box.parentElement && box.parentElement !== document.body) {
    const parent = box.parentElement;
    const takesInOtherContent = [...parent.children].some(
      (sibling) => sibling !== box && holdsKeepVisible(sibling, keepVisible)
    );
    if (takesInOtherContent || parent.matches(NEVER_HIDE)) break;
    box = parent;
  }
  return box;
}

// the box to hide for a heading, or null if no safe box is found
function findBox(heading, keepVisible) {
  const box = findAnswerPanel(heading) ?? climbToBox(heading, keepVisible);
  return box !== heading && isSafeToHide(box) ? box : null;
}

function applyHiding() {
  if (mode !== "hide") {
    showAll();
    return;
  }
  if (!document.body) return;
  for (const { texts, keepVisible } of SECTIONS) {
    for (const heading of findHeadings(texts)) {
      findBox(heading, keepVisible)?.classList.add(HIDDEN_CLASS);
    }
  }
}

async function init() {
  ({ mode } = await chrome.storage.sync.get({ mode: "web" }));
  applyHiding();

  // the AI Overview often loads after the rest of the page
  new MutationObserver(applyHiding).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // react to the popup changing the mode
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && "mode" in changes) {
      mode = changes.mode.newValue;
      applyHiding();
    }
  });
}

init();
