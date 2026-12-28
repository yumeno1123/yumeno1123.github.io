/**
 * yumeno1123 公開作品ポータル 設定・キュレーションデータ
 * 新しい公開リポジトリは GitHub API から自動で一覧に追加されます。
 * 日本語タイトルや説明・専用アイコンを付けたい場合は CURATED_PROJECTS に追記してください。
 */
export const PORTAL_CONFIG = {
  username: "yumeno1123",
  siteTitle: "yumeno1123",
  siteSubtitle: "Web Apps & Experiments",
  profileUrl: "https://github.com/yumeno1123",
  excludedRepos: ["yumeno1123.github.io", "yumeno1123"],
  cacheKey: "yumeno1123_portal_repos_v1",
  cacheTtlMs: 10 * 60 * 1000,
};

export const CATEGORY_LABELS = {
  all: "すべて",
  sim: "シミュレーター",
  game: "ゲーム",
  tool: "実用ツール",
  other: "その他",
};

export const CURATED_PROJECTS = [
  {
    repo: "snow-crystal-sim",
    title: "Snow Crystal Atelier",
    subtitle: "雪の結晶シミュレーター",
    category: "sim",
    description:
      "物理モデルで雪の結晶をリアルタイムに育て、2D/3D立体鑑賞や観測スタンプ帳・高精細PNG保存を楽しめる軽量Webシミュレーター。",
    liveUrl: "https://yumeno1123.github.io/snow-crystal-sim/",
    repoUrl: "https://github.com/yumeno1123/snow-crystal-sim",
    language: "JavaScript",
    pushedAt: "2026-12-28",
    tags: ["2D/3D鑑賞", "物理モデル", "PNG保存"],
    accent: "#7dd3fc",
    motif: "snow",
    order: 1,
  },
  {
    repo: "Fire_Starter",
    title: "FIRE STARTER",
    subtitle: "ファイヤースターター",
    category: "game",
    description:
      "深紅の縦型携帯機と4階調オリーブ液晶で、思春期の閉塞感とジレンマを描くアートゲーム。CanvasとWeb Audioのみで表現。",
    liveUrl: "https://yumeno1123.github.io/Fire_Starter/",
    repoUrl: "https://github.com/yumeno1123/Fire_Starter",
    language: "TypeScript",
    pushedAt: "2026-12-25",
    tags: ["アートゲーム", "レトロ液晶", "Web Audio"],
    accent: "#f87171",
    motif: "fire",
    order: 2,
  },
  {
    repo: "genba-todo",
    title: "民間造成工事 現場TODO・擁壁管理",
    subtitle: "現場チェック＆写真リスト",
    category: "tool",
    description:
      "スマホから現場ごとのTODO・複数擁壁の個別チェック・写真リストを管理できる造成工事向けアプリ。端末内保存＆バックアップ対応。",
    liveUrl: "https://yumeno1123.github.io/genba-todo/",
    repoUrl: "https://github.com/yumeno1123/genba-todo",
    language: "JavaScript",
    pushedAt: "2026-11-20",
    tags: ["スマホ対応", "端末内保存", "業務管理"],
    accent: "#fbbf24",
    motif: "genba",
    order: 3,
  },
  {
    repo: "DogCollection",
    title: "わんわんクイズ＆ポケット犬種図鑑",
    subtitle: "犬種当てクイズ＆コレクション",
    category: "game",
    description:
      "DogAPIの犬写真で遊ぶ4モードの犬種当てクイズと、正解を重ねて豆知識を解放していくコレクション式ポケット犬種図鑑。",
    liveUrl: "https://yumeno1123.github.io/DogCollection/",
    repoUrl: "https://github.com/yumeno1123/DogCollection",
    language: "JavaScript",
    pushedAt: "2026-06-20",
    tags: ["4モードクイズ", "犬種図鑑", "DogAPI"],
    accent: "#f59e0b",
    motif: "dog",
    order: 4,
  },
  {
    repo: "Triple-Triad",
    title: "Triple Triad",
    subtitle: "FF8カードゲーム ファンリメイク",
    category: "game",
    description:
      "FF8のカードゲーム「トリプルトライアド」をブラウザで再現。特殊ルール・属性・コンボ・AI対戦に対応したファンメイドリメイク。",
    liveUrl: "https://yumeno1123.github.io/Triple-Triad/",
    repoUrl: "https://github.com/yumeno1123/Triple-Triad",
    language: "JavaScript",
    pushedAt: "2026-03-07",
    tags: ["カードゲーム", "AI対戦", "特殊ルール"],
    accent: "#818cf8",
    motif: "cards",
    order: 5,
  },
];
