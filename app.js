"use strict";
const $ = id => document.getElementById(id);
const pages = ["home", "poems", "collections", "collection", "poem", "about"];
let poems = [];
let loadError = false;
const slug = value => value.toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "") || "untitled";
const node = (tag, className, value) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value !== undefined) el.textContent = value;
  return el;
};

function parsePoems(text) {
  const blocks = text.replace(/\r\n?/g, "\n")
    .replace(/^(?:#[^\n]*\n)+/, "")
    .split(/^[ \t]*===[ \t]*$/m);
  const seen = new Set();
  return blocks.flatMap(block => {
    const boundary = block.match(/^---[ \t]*$/m);
    if (!boundary) return [];
    const header = block.slice(0, boundary.index);
    const fields = {};
    for (const line of header.split("\n")) {
      const match = line.match(/^(Title|Date|Collection):\s*(.*)$/i);
      if (match) fields[match[1].toLowerCase()] = match[2].trim();
    }
    // Preserve indentation and all internal line breaks.
    const body = block.slice(boundary.index + boundary[0].length)
      .replace(/^\n/, "").replace(/\n+$/, "");
    if (!fields.title || !body.trim()) return [];
    const base = slug(fields.title);
    let id = base, n = 2;
    while (seen.has(id)) id = base + "-" + n++;
    seen.add(id);
    return [{id, title: fields.title, collection: fields.collection || "",
      date: fields.date || "", body}];
  });
}
function collections() {
  const result = new Map();
  for (const poem of poems) if (poem.collection) {
    if (!result.has(poem.collection)) result.set(poem.collection, []);
    result.get(poem.collection).push(poem);
  }
  return result;
}
function formatDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const parsed = new Date(date + "T12:00:00Z");
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-US", {year:"numeric", month:"long", day:"numeric", timeZone:"UTC"}).format(parsed);
}
function metadata(poem) {
  return [poem.collection, poem.date && formatDate(poem.date)].filter(Boolean).join(" · ");
}
function row(title, meta, href) {
  const a = node("a", "poem-row");
  a.href = href;
  const block = node("div");
  block.append(node("div", "row-title", title));
  if (meta) block.append(node("div", "row-meta", meta));
  const arrow = node("span", "row-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  a.append(block, arrow);
  return a;
}
function renderList(element, items, emptyMessage) {
  element.replaceChildren();
  if (!items.length) {
    element.append(node("p", "empty", loadError ? "The archive could not be loaded. Please try again later." : emptyMessage));
    return;
  }
  for (const p of items) element.append(row(p.title, metadata(p), "#poem/" + encodeURIComponent(p.id)));
}
function renderArchive() {
  const q = $("poem-search").value.trim().toLowerCase();
  const collection = $("collection-filter").value;
  const found = poems.filter(p => (!collection || p.collection === collection) &&
    (!q || (p.title + " " + p.collection + " " + p.body).toLowerCase().includes(q)));
  renderList($("archive-list"), found, q || collection ? "No poems match your search." : "The archive is waiting for its first poem.");
}
function renderLists() {
  renderList($("recent-list"), poems.slice(0, 4), "The archive is waiting for its first poem.");
  const groups = collections();
  const select = $("collection-filter");
  select.replaceChildren(new Option("All collections", ""));
  for (const [name] of groups) select.append(new Option(name, name));
  const list = $("collection-list");
  list.replaceChildren();
  if (!groups.size) list.append(node("p", "empty", loadError ? "The archive could not be loaded." : "No collections yet."));
  for (const [name, items] of groups) {
    list.append(row(name, items.length + (items.length === 1 ? " poem" : " poems"), "#collection/" + encodeURIComponent(name)));
  }
  renderArchive();
}
function route() {
  const raw = location.hash.slice(1);
  const [kind, ...rest] = raw.split("/");
  let key = "";
  try { key = decodeURIComponent(rest.join("/")); } catch (_) {}
  let page = pages.includes(kind) ? kind : "home";
  let label = "";
  if (page === "poem") {
    const poem = poems.find(p => p.id === key);
    if (!poem) { page = "poems"; }
    else {
      $("poem-title").textContent = poem.title;
      $("poem-meta").textContent = metadata(poem);
      $("poem-meta").hidden = !metadata(poem);
      $("poem-body").textContent = poem.body;
      label = poem.title;
    }
  }
  if (page === "collection") {
    const items = collections().get(key);
    if (!items) page = "collections";
    else {
      $("collection-title").textContent = key;
      renderList($("collection-poems"), items, "No poems yet.");
      label = key;
    }
  }
  for (const id of pages) $(id + "-view").hidden = id !== page;
  document.querySelectorAll("[data-nav]").forEach(link => {
    const active = link.dataset.nav === page ||
      (page === "poem" && link.dataset.nav === "poems") ||
      (page === "collection" && link.dataset.nav === "collections");
    if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  });
  const title = label || ({poems:"Poems", collections:"Collections", about:"About"}[page]);
  document.title = title ? title + " — A Place" : "A Place — Eunsoo Lee";
  window.scrollTo({top:0, behavior:"instant"});
}
async function start() {
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    $("main").focus();
    $("main").scrollIntoView({block:"start"});
  });
  $("year").textContent = new Date().getFullYear();
  $("poem-search").addEventListener("input", renderArchive);
  $("collection-filter").addEventListener("change", renderArchive);
  try {
    const response = await fetch("poems.txt", {cache:"no-cache"});
    if (!response.ok) throw new Error("Poems unavailable");
    poems = parsePoems(await response.text());
  } catch (_) { loadError = true; }
  renderLists();
  route();
  window.addEventListener("hashchange", route);
  try {
    const response = await fetch("about.txt", {cache:"no-cache"});
    if (response.ok) $("about-copy").textContent = (await response.text()).trim();
  } catch (_) {}
}
start();
