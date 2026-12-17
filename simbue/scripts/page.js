import { setupDiagram } from "./diagram.js";
import { setupChapters } from "./chapters.js";

setupDiagram(document.querySelector(".pipeline"));
setupChapters(document.querySelector(".reconstruction"));

// Content, tables, and native video controls remain usable without this script.
const contents = document.querySelector("#contents");
const menu = document.querySelector(".menu");
const links = [...contents.querySelectorAll("a")];
const targets = links.map((link) => document.querySelector(link.hash));

function setMenu(open) {
  contents.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!contents.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && contents.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

function highlightSection() {
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? links.length - 1 : targets.findLastIndex((el) => el.getBoundingClientRect().top < 125);
  const current = links[Math.max(0, index)];
  if (current.hasAttribute("aria-current")) return;
  contents.querySelector("[aria-current]")?.removeAttribute("aria-current");
  current.setAttribute("aria-current", "location");
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
highlightSection();

const chooser = document.querySelector(".chooser");
const tasks = [...chooser.querySelectorAll("button")];
function showTask(selected) {
  for (const button of tasks) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const active = selected === button;
    button.setAttribute("aria-pressed", String(active));
    panel.hidden = !active;
    if (!active) panel.querySelector("video").pause();
  }
}
tasks.forEach((button) => button.addEventListener("click", () => showTask(button)));
showTask(tasks[0]);
chooser.hidden = false;

const notice = document.querySelector(".notice");
let dismiss;
function announce(message) {
  clearTimeout(dismiss);
  notice.textContent = message;
  dismiss = setTimeout(() => {
    notice.textContent = "";
  }, 3000);
}
for (const button of document.querySelectorAll("[data-unreleased]")) {
  button.addEventListener("click", () => announce(`${button.dataset.unreleased} link coming soon.`));
}

const videos = document.querySelectorAll("video");
for (const video of videos) {
  video.addEventListener("play", () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}
const copy = document.querySelector("#copy");
const citation = document.querySelector("#bibtex code");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copy.textContent = "Copied";
    setTimeout(() => {
      copy.textContent = "Copy";
    }, 2000);
  } catch {
    window.getSelection().selectAllChildren(citation);
    announce("Citation selected. Use your device’s copy command.");
  }
});

function syncSelection(container, attribute, value) {
  for (const item of container.querySelectorAll(`[data-${attribute}]`)) {
    item.hidden = item.dataset[attribute] !== value;
  }
}

const explorer = document.querySelector(".explorer");
function updateYaw() {
  const angle = explorer.querySelector("input:checked").value;
  syncSelection(explorer, "angle", angle);
}
explorer.addEventListener("change", updateYaw);
updateYaw();

const features = document.querySelector(".feature-demo");
function updateFeatures() {
  const view = features.querySelector("[name=camera]:checked").value;
  const door = features.querySelector("[name=door]:checked").value;
  syncSelection(features, "view", `${door}-${view}`);
}
features.addEventListener("change", updateFeatures);
updateFeatures();

// The introduction links to the +55° bottle trial even after viewing the oven.
document.querySelector(".teaser a").addEventListener("click", () => showTask(tasks[0]));
