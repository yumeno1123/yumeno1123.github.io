import { CATEGORY_LABELS, CURATED_PROJECTS, PORTAL_CONFIG } from "./projects.js?v=20261229-1";
import { filterAndSortProjects, mergeProjects } from "./portal-core.js?v=20261229-1";

const THEME_STORAGE_KEY = "yumeno1123_portal_theme";
const SVG_NS = "http://www.w3.org/2000/svg";
// 作品がこの数に届くまでは、検索欄と並び順を隠して作品をすぐ見せる
const SEARCH_MIN_PROJECTS = 8;
// 絵柄の色は CSS のアクセント色（--card-accent）をそのまま使う
const MOTIF_COLOR = "currentColor";

const state = {
  projects: mergeProjects(CURATED_PROJECTS, [], PORTAL_CONFIG),
  category: "all",
  query: "",
  sort: "featured",
  isSyncing: false,
};

const els = {
  projectCount: document.getElementById("project-count"),
  categoryTabs: document.getElementById("category-tabs"),
  searchInput: document.getElementById("search-input"),
  searchSortRow: document.getElementById("search-sort-row"),
  searchClear: document.getElementById("search-clear"),
  sortSelect: document.getElementById("sort-select"),
  grid: document.getElementById("projects-grid"),
  emptyState: document.getElementById("empty-state"),
  resetFilters: document.getElementById("reset-filters"),
  themeToggle: document.getElementById("theme-toggle"),
  themeIcon: document.getElementById("theme-icon"),
  themeLabel: document.getElementById("theme-label"),
  metaThemeColor: document.getElementById("meta-theme-color"),
  syncStatus: document.getElementById("sync-status"),
  syncDot: document.getElementById("sync-dot"),
  syncMessage: document.getElementById("sync-message"),
  refreshBtn: document.getElementById("refresh-btn"),
};

function createSvgElement(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createMotifSvg(motif, accent) {
  const svg = createSvgElement("svg", {
    viewBox: "0 0 80 80",
    fill: "none",
    class: "card-motif",
    "aria-hidden": "true",
  });

  if (motif === "snow") {
    for (let i = 0; i < 6; i++) {
      const g = createSvgElement("g", {
        transform: `rotate(${i * 60} 40 40)`,
        stroke: accent,
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      });
      g.appendChild(createSvgElement("line", { x1: 40, y1: 12, x2: 40, y2: 40 }));
      g.appendChild(createSvgElement("path", { d: "M33 21 L40 27 L47 21" }));
      g.appendChild(createSvgElement("path", { d: "M35 30 L40 34 L45 30" }));
      svg.appendChild(g);
    }
    svg.appendChild(
      createSvgElement("circle", { cx: 40, cy: 40, r: 4.5, fill: accent, "fill-opacity": "0.35", stroke: accent, "stroke-width": "2" })
    );
    return svg;
  }

  if (motif === "fire") {
    svg.appendChild(
      createSvgElement("rect", {
        x: 22,
        y: 10,
        width: 36,
        height: 60,
        rx: 7,
        stroke: accent,
        "stroke-width": "2.6",
        fill: accent,
        "fill-opacity": "0.1",
      })
    );
    svg.appendChild(
      createSvgElement("rect", {
        x: 27,
        y: 16,
        width: 26,
        height: 22,
        rx: 2.5,
        stroke: accent,
        "stroke-width": "2",
        fill: accent,
        "fill-opacity": "0.22",
      })
    );
    svg.appendChild(
      createSvgElement("path", {
        d: "M40 21 C43 25 45 28 43 32 C41 34 38 34 37 31 C35 28 38 24 40 21 Z",
        fill: accent,
      })
    );
    svg.appendChild(createSvgElement("path", { d: "M32 47 v10 M27 52 h10", stroke: accent, "stroke-width": "2.4", "stroke-linecap": "round" }));
    svg.appendChild(createSvgElement("circle", { cx: 48, cy: 50, r: 2.8, fill: accent }));
    svg.appendChild(createSvgElement("circle", { cx: 52, cy: 56, r: 2.8, fill: accent }));
    return svg;
  }

  if (motif === "dog") {
    svg.appendChild(createSvgElement("ellipse", { cx: 24, cy: 33, rx: 5.5, ry: 8, transform: "rotate(-18 24 33)", fill: accent, "fill-opacity": "0.85" }));
    svg.appendChild(createSvgElement("ellipse", { cx: 35, cy: 24, rx: 5.5, ry: 8, transform: "rotate(-6 35 24)", fill: accent, "fill-opacity": "0.9" }));
    svg.appendChild(createSvgElement("ellipse", { cx: 46, cy: 24, rx: 5.5, ry: 8, transform: "rotate(6 46 24)", fill: accent, "fill-opacity": "0.9" }));
    svg.appendChild(createSvgElement("ellipse", { cx: 56, cy: 33, rx: 5.5, ry: 8, transform: "rotate(18 56 33)", fill: accent, "fill-opacity": "0.85" }));
    svg.appendChild(
      createSvgElement("path", {
        d: "M40 36 C49 36 55 44 53 52 C51 58 45 58 40 56 C35 58 29 58 27 52 C25 44 31 36 40 36 Z",
        fill: accent,
        "fill-opacity": "0.3",
        stroke: accent,
        "stroke-width": "2.4",
      })
    );
    return svg;
  }

  if (motif === "cards") {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const active = (row + col) % 2 === 0;
        svg.appendChild(
          createSvgElement("rect", {
            x: 16 + col * 17,
            y: 16 + row * 17,
            width: 14,
            height: 14,
            rx: 3,
            stroke: accent,
            "stroke-width": "2",
            fill: accent,
            "fill-opacity": active ? "0.28" : "0.06",
          })
        );
      }
    }
    return svg;
  }

  // Generic motif for newly auto-discovered public repos
  svg.appendChild(
    createSvgElement("rect", {
      x: 16,
      y: 18,
      width: 48,
      height: 44,
      rx: 8,
      stroke: accent,
      "stroke-width": "2.4",
      fill: accent,
      "fill-opacity": "0.1",
    })
  );
  svg.appendChild(
    createSvgElement("path", {
      d: "M31 33 L24 40 L31 47 M49 33 L56 40 L49 47 M43 31 L37 49",
      stroke: accent,
      "stroke-width": "2.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    })
  );
  return svg;
}

function applyTheme(theme) {
  const safe = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", safe);
  if (els.metaThemeColor) {
    els.metaThemeColor.setAttribute("content", safe === "light" ? "#f4f6fa" : "#090d16");
  }
  const isLight = safe === "light";
  els.themeToggle.setAttribute("aria-pressed", String(isLight));
  els.themeToggle.setAttribute(
    "aria-label",
    isLight ? "ダーク表示に切り替える" : "ライト表示に切り替える"
  );
  els.themeIcon.textContent = isLight ? "☾" : "☀";
  els.themeLabel.textContent = isLight ? "ダーク表示にする" : "ライト表示にする";
  try {
    localStorage.setItem(THEME_STORAGE_KEY, safe);
  } catch {
    // プライベートブラウジング等での保存不可は無視
  }
}

function setSyncStatus(mode, text) {
  // 普段は仕組みの話を見せず、GitHubにつながらないときだけ案内する
  els.syncStatus.hidden = mode !== "offline";
  els.syncDot.setAttribute("data-state", mode);
  els.syncMessage.textContent = text;
}

function formatUpdatedLabel(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || "");
  if (!match) return "";
  const [, year, month, day] = match;
  const monthDay = `${Number(month)}月${Number(day)}日`;
  const isThisYear = Number(year) === new Date().getFullYear();
  return `${isThisYear ? monthDay : `${year}年${monthDay}`}更新`;
}

function formatTime(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getAvailableCategories(projects) {
  const present = new Set(projects.map((p) => p.category));
  const order = ["all", "sim", "game", "tool", "other"];
  return order.filter((cat) => cat === "all" || present.has(cat));
}

function renderCategories() {
  const categories = getAvailableCategories(state.projects);
  if (!categories.includes(state.category)) {
    state.category = "all";
  }

  els.categoryTabs.textContent = "";
  for (const cat of categories) {
    const count =
      cat === "all"
        ? state.projects.length
        : state.projects.filter((p) => p.category === cat).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-tab";
    btn.setAttribute("aria-pressed", String(state.category === cat));
    btn.textContent = `${CATEGORY_LABELS[cat] || cat} (${count})`;
    btn.addEventListener("click", () => {
      state.category = cat;
      renderAll();
    });
    els.categoryTabs.appendChild(btn);
  }
}

function createExternalLink(className, href, text) {
  const link = document.createElement("a");
  link.className = className;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = text;
  return link;
}

function createProjectCard(project) {
  const article = document.createElement("article");
  article.className = "project-card";

  const banner = document.createElement("div");
  banner.className = "card-banner";
  banner.appendChild(createMotifSvg(project.motif, MOTIF_COLOR));
  article.appendChild(banner);

  const body = document.createElement("div");
  body.className = "card-body";

  const head = document.createElement("div");
  head.className = "card-head";

  const statusText = project.isAutoDiscovered ? "自動追加" : project.archived ? "アーカイブ" : "";
  const eyebrow = document.createElement("p");
  eyebrow.className = "card-eyebrow";
  eyebrow.textContent = [CATEGORY_LABELS[project.category] || "その他", statusText]
    .filter(Boolean)
    .join(" · ");
  head.appendChild(eyebrow);

  const title = document.createElement("h2");
  title.className = "card-title";
  title.textContent = project.title;
  head.appendChild(title);

  if (project.subtitle) {
    const subtitle = document.createElement("p");
    subtitle.className = "card-subtitle";
    subtitle.textContent = project.subtitle;
    head.appendChild(subtitle);
  }
  body.appendChild(head);

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = project.description;
  body.appendChild(desc);

  if (Array.isArray(project.tags) && project.tags.length > 0) {
    const tagsEl = document.createElement("div");
    tagsEl.className = "card-tags";
    for (const tag of project.tags.slice(0, 4)) {
      const pill = document.createElement("span");
      pill.className = "tag-pill";
      pill.textContent = tag;
      tagsEl.appendChild(pill);
    }
    body.appendChild(tagsEl);
  }

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const langSpan = document.createElement("span");
  langSpan.className = "lang-item";
  const dot = document.createElement("span");
  dot.className = "lang-dot";
  langSpan.appendChild(dot);
  langSpan.appendChild(document.createTextNode(project.language || "Web"));
  meta.appendChild(langSpan);

  const dateSpan = document.createElement("span");
  dateSpan.textContent = formatUpdatedLabel(project.pushedAt);
  meta.appendChild(dateSpan);
  body.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (project.liveUrl) {
    actions.appendChild(createExternalLink("btn-primary", project.liveUrl, "アプリを開く ↗"));

    if (project.repoUrl) {
      const repoLink = createExternalLink("btn-secondary", project.repoUrl, "GitHub");
      repoLink.setAttribute("aria-label", `${project.title} のGitHubリポジトリを開く`);
      actions.appendChild(repoLink);
    }
  } else if (project.repoUrl) {
    actions.appendChild(createExternalLink("btn-primary", project.repoUrl, "GitHubで見る ↗"));
  }

  body.appendChild(actions);
  article.appendChild(body);
  return article;
}

function renderProjects() {
  const visible = filterAndSortProjects(state.projects, {
    category: state.category,
    query: state.query,
    sort: state.sort,
  });

  els.projectCount.textContent = `${state.projects.length} 作品`;
  els.grid.textContent = "";

  if (visible.length === 0) {
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  const fragment = document.createDocumentFragment();
  for (const project of visible) {
    fragment.appendChild(createProjectCard(project));
  }
  els.grid.appendChild(fragment);
}

function renderAll() {
  const showSearch = state.projects.length >= SEARCH_MIN_PROJECTS;
  els.searchSortRow.hidden = !showSearch;
  if (!showSearch) {
    state.query = "";
    state.sort = "featured";
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    els.sortSelect.value = "featured";
  }
  renderCategories();
  renderProjects();
}

function showRepos(repos) {
  state.projects = mergeProjects(CURATED_PROJECTS, repos, PORTAL_CONFIG);
  renderAll();
}

function readCachedRepos() {
  try {
    const raw = localStorage.getItem(PORTAL_CONFIG.cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.fetchedAt !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedRepos(repos) {
  try {
    localStorage.setItem(
      PORTAL_CONFIG.cacheKey,
      JSON.stringify({ fetchedAt: Date.now(), repos })
    );
  } catch {
    // ストレージ上限や制限時はスキップ
  }
}

async function syncFromGitHub({ force = false } = {}) {
  if (state.isSyncing) return;

  const cached = readCachedRepos();
  if (!force && cached && Date.now() - cached.fetchedAt < PORTAL_CONFIG.cacheTtlMs) {
    showRepos(cached.repos);
    setSyncStatus("ok", `GitHubと同期済み（確認 ${formatTime(new Date(cached.fetchedAt))}）`);
    return;
  }

  state.isSyncing = true;
  els.refreshBtn.disabled = true;
  setSyncStatus("loading", "GitHubの最新リポジトリを確認中…");

  try {
    const endpoint = `https://api.github.com/users/${encodeURIComponent(
      PORTAL_CONFIG.username
    )}/repos?per_page=100&sort=pushed`;
    const res = await fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const repos = await res.json();
    if (!Array.isArray(repos)) {
      throw new Error("Unexpected response");
    }

    writeCachedRepos(repos);
    showRepos(repos);
    const autoCount = state.projects.filter((p) => p.isAutoDiscovered).length;
    const suffix = autoCount > 0 ? `・自動追加 ${autoCount} 件` : "";
    setSyncStatus("ok", `GitHubと同期済み（確認 ${formatTime(new Date())}${suffix}）`);
  } catch {
    if (cached) {
      showRepos(cached.repos);
      setSyncStatus("offline", "GitHubにつながらないため、前回保存した一覧を表示しています。");
    } else {
      setSyncStatus("offline", "GitHubにつながらないため、基本の一覧を表示しています。");
    }
  } finally {
    state.isSyncing = false;
    els.refreshBtn.disabled = false;
  }
}

function bindEvents() {
  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    els.searchClear.hidden = !state.query;
    renderProjects();
  });

  els.searchClear.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    els.searchInput.focus();
    renderProjects();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProjects();
  });

  els.resetFilters.addEventListener("click", () => {
    state.category = "all";
    state.query = "";
    state.sort = "featured";
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    els.sortSelect.value = "featured";
    renderAll();
  });

  els.refreshBtn.addEventListener("click", () => {
    syncFromGitHub({ force: true });
  });
}

function init() {
  const initialTheme = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(initialTheme);
  bindEvents();
  renderAll();
  syncFromGitHub({ force: false });
}

init();
