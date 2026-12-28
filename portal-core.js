/**
 * 作品データの統合・絞り込み・並び替え・安全なURL検証を担う純粋関数群
 */

export function sanitizeUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}

export function formatIsoDate(iso) {
  if (typeof iso !== "string" || !iso) return "";
  const match = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

export function inferCategory(remoteRepo) {
  const topics = Array.isArray(remoteRepo?.topics)
    ? remoteRepo.topics.map((t) => String(t).toLowerCase())
    : [];
  const text = `${remoteRepo?.name || ""} ${remoteRepo?.description || ""}`.toLowerCase();

  if (
    topics.some((t) => ["sim", "simulation", "simulator", "physics"].includes(t)) ||
    text.includes("sim") ||
    text.includes("シミュレーター")
  ) {
    return "sim";
  }
  if (
    topics.some((t) => ["game", "retro-game", "quiz", "puzzle", "card-game"].includes(t)) ||
    text.includes("game") ||
    text.includes("ゲーム") ||
    text.includes("クイズ")
  ) {
    return "game";
  }
  if (
    topics.some((t) => ["tool", "utility", "todo", "productivity", "app"].includes(t)) ||
    text.includes("todo") ||
    text.includes("ツール") ||
    text.includes("管理")
  ) {
    return "tool";
  }
  return "other";
}

export function resolveLiveUrl(remoteRepo, username) {
  const homepage = sanitizeUrl(remoteRepo?.homepage);
  if (homepage) return homepage;
  if (remoteRepo?.has_pages && remoteRepo?.name && username) {
    return `https://${encodeURIComponent(username)}.github.io/${encodeURIComponent(remoteRepo.name)}/`;
  }
  return "";
}

/**
 * キュレーション済み配列と GitHub API レスポンスを統合する
 */
export function mergeProjects(curatedList, remoteRepos, config) {
  const username = config?.username || "";
  const excluded = new Set(
    (config?.excludedRepos || []).map((name) => String(name).toLowerCase())
  );

  const remoteByKey = new Map();
  if (Array.isArray(remoteRepos)) {
    for (const r of remoteRepos) {
      if (!r || typeof r.name !== "string") continue;
      if (r.private === true) continue;
      const key = r.name.toLowerCase();
      if (excluded.has(key)) continue;
      remoteByKey.set(key, r);
    }
  }

  const merged = [];
  const seen = new Set();

  for (const item of curatedList || []) {
    const key = String(item.repo || "").toLowerCase();
    seen.add(key);
    const remote = remoteByKey.get(key);
    const pushedAtIso =
      (typeof remote?.pushed_at === "string" && remote.pushed_at) ||
      item.pushedAt ||
      "";
    const pushedAt = formatIsoDate(pushedAtIso);
    const liveUrl = sanitizeUrl(item.liveUrl) || resolveLiveUrl(remote, username);
    const repoUrl =
      sanitizeUrl(remote?.html_url) ||
      sanitizeUrl(item.repoUrl) ||
      (username ? `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(item.repo)}` : "");

    merged.push({
      ...item,
      liveUrl,
      repoUrl,
      language: remote?.language || item.language || "",
      pushedAt,
      pushedAtIso,
      stars: typeof remote?.stargazers_count === "number" ? remote.stargazers_count : 0,
      archived: Boolean(remote?.archived),
      isAutoDiscovered: false,
    });
  }

  let autoOrder = (curatedList?.length || 0) + 1;
  for (const [key, remote] of remoteByKey.entries()) {
    if (seen.has(key)) continue;
    const topics = Array.isArray(remote.topics)
      ? remote.topics.filter((t) => typeof t === "string" && t.trim()).slice(0, 3)
      : [];
    const tags = topics.length > 0 ? topics : remote.has_pages ? ["GitHub Pages"] : ["Repository"];
    if (remote.fork && !tags.includes("Fork")) {
      tags.push("Fork");
    }

    merged.push({
      repo: remote.name,
      title: remote.name,
      subtitle: remote.has_pages ? "自動追加された公開アプリ" : "自動追加された公開リポジトリ",
      category: inferCategory(remote),
      description:
        (typeof remote.description === "string" && remote.description.trim()) ||
        "GitHubで公開されているリポジトリです。",
      liveUrl: resolveLiveUrl(remote, username),
      repoUrl: sanitizeUrl(remote.html_url),
      language: remote.language || "",
      pushedAt: formatIsoDate(remote.pushed_at),
      pushedAtIso: typeof remote.pushed_at === "string" ? remote.pushed_at : "",
      stars: typeof remote.stargazers_count === "number" ? remote.stargazers_count : 0,
      archived: Boolean(remote.archived),
      tags,
      accent: "#38bdf8",
      motif: "auto",
      order: autoOrder++,
      isAutoDiscovered: true,
    });
  }

  return merged;
}

/**
 * カテゴリ・検索キーワード・並び順で絞り込みとソートを行う
 */
export function filterAndSortProjects(projects, { category = "all", query = "", sort = "featured" } = {}) {
  const normalizedQuery = String(query || "").trim().toLowerCase();

  const filtered = (projects || []).filter((p) => {
    if (category && category !== "all" && p.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      p.title,
      p.subtitle,
      p.repo,
      p.description,
      p.language,
      ...(Array.isArray(p.tags) ? p.tags : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  if (sort === "updated") {
    sorted.sort(
      (a, b) =>
        (b.pushedAtIso || b.pushedAt || "").localeCompare(a.pushedAtIso || a.pushedAt || "") ||
        (a.order || 999) - (b.order || 999)
    );
  } else if (sort === "name") {
    sorted.sort((a, b) => (a.title || "").localeCompare(b.title || "", "ja"));
  } else {
    // featured: 新しく自動発見されたリポジトリはキュレーションの直後に更新日順で表示
    sorted.sort((a, b) => {
      if (a.isAutoDiscovered !== b.isAutoDiscovered) {
        return a.isAutoDiscovered ? 1 : -1;
      }
      if (!a.isAutoDiscovered) {
        return (a.order || 999) - (b.order || 999);
      }
      return (b.pushedAtIso || b.pushedAt || "").localeCompare(a.pushedAtIso || a.pushedAt || "");
    });
  }

  return sorted;
}
