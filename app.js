/* YouTube Frontpage Previewer — 100% static, no build step. */

const DATA = window.YT_PREVIEW_DATA || { videos: [], topics: [], channels: {}, featured: [] };
const VIDEOS = Array.isArray(DATA.videos) ? DATA.videos : [];
const TOPICS = Array.isArray(DATA.topics) ? DATA.topics : [];
const AVATARS = DATA.channels || {};

const AVATAR_PALETTE = [
  ["#b71c1c", "#ef5350"],
  ["#4a148c", "#9575cd"],
  ["#0d47a1", "#42a5f5"],
  ["#1b5e20", "#66bb6a"],
  ["#880e4f", "#ec407a"],
  ["#004d40", "#26a69a"],
  ["#311b92", "#7e57c2"],
  ["#bf360c", "#ff7043"],
  ["#263238", "#78909c"],
  ["#e65100", "#ffa726"]
];

const THUMB_STEPS = ["hq720", "sddefault", "hqdefault", "mqdefault"];

/* Public Piped API mirrors (no key, CORS enabled). Tried in order. */
const PIPED_INSTANCES = [
  "https://api.piped.private.coffee",
  "https://pipedapi.ducks.party"
];

const state = {
  userVideo: null,
  order: [],
  activeCategory: "All",
  query: "",
  metaToken: 0,
  view: "home",
  live: null,
  liveToken: 0,
  badgeHidden: false,
  forYouOrder: null,
  forYouUserAt: 0,
  searchInsertFraction: 0.5,
  topicCache: {}
};

const grid = document.getElementById("grid");
const sections = document.getElementById("sections");
const chips = document.getElementById("chips");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyText = document.getElementById("empty-text");
const emptyLink = document.getElementById("empty-link");
const liveBanner = document.getElementById("live-banner");
const viewToggle = document.getElementById("view-toggle");
const colsSwitch = document.querySelector(".cols-switch");
const findPreviewBtn = document.getElementById("find-preview");
const previewForm = document.getElementById("preview-form");
const previewInput = document.getElementById("video-url");
const clearBtn = document.getElementById("clear-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const hideBarBtn = document.getElementById("hide-bar");
const showBarBtn = document.getElementById("show-bar");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const toastEl = document.getElementById("toast");

const dialog = document.getElementById("lightbox");
let lbFrame = null;
const lbTitle = document.getElementById("lb-title");
const lbAvatar = document.getElementById("lb-avatar");
const lbAuthor = document.getElementById("lb-author");
const lbSubs = document.getElementById("lb-subs");
const lbStats = document.getElementById("lb-stats");
const lbDescText = document.getElementById("lb-desc-text");
const lbWatch = document.getElementById("lb-watch");
const lbLike = document.getElementById("lb-like");
const lbLikeCount = document.getElementById("lb-like-count");
const lbDislike = document.getElementById("lb-dislike");
const lbSubscribe = document.getElementById("lb-subscribe");
const lbShare = document.getElementById("lb-share");
const lbRelated = document.getElementById("lb-related");
const lbClose = document.getElementById("lb-close");
const playerPoster = document.getElementById("player-poster");
const posterMedia = document.getElementById("poster-media");
const playerEl = dialog.querySelector(".player");

let frameTimer = null;

let currentVideo = null;
let toastTimer = null;
let ytApiPromise = null;

/* ---------- utilities ---------- */

function readPref(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function writePref(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage may be unavailable in private mode */
  }
}

function shuffle(list) {
  const array = list.slice();
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return character;
    }
  });
}

function hashString(value) {
  let hash = 0;
  const text = String(value || "");
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function initialsFor(name) {
  const cleaned = String(name || "").replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  if (!cleaned) return "YT";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    const word = parts[0];
    if (word.length <= 4 && word === word.toUpperCase()) return word.charAt(0);
    return word.slice(0, 2).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

function avatarGradient(name) {
  const colors = AVATAR_PALETTE[hashString(name) % AVATAR_PALETTE.length];
  return `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
}

function avatarSource(name, explicit) {
  return explicit || AVATARS[name] || "";
}

function avatarStyle(name, source) {
  const gradient = avatarGradient(name || "YouTube");
  if (!source) return `background:${gradient}`;
  return `background:${gradient};background-image:url('${String(source).replace(/'/g, "%27")}');background-size:cover;background-position:center`;
}

function paintAvatar(element, name, explicit) {
  const source = avatarSource(name, explicit);
  element.textContent = initialsFor(name);
  element.style.backgroundColor = "#272727";
  element.style.backgroundImage = source
    ? `url("${String(source).replace(/"/g, "%22")}")`
    : avatarGradient(name || "YouTube");
  element.style.backgroundSize = "cover";
  element.style.backgroundPosition = "center";
  element.classList.toggle("has-photo", Boolean(source));
}

function paintStaticAvatars() {
  document.querySelectorAll("[data-avatar]").forEach((element) => {
    paintAvatar(element, element.dataset.avatar, element.dataset.avatarSrc || "");
  });
}

function statsText(video) {
  const views = video.views
    ? (video.views.endsWith("views") ? video.views : `${video.views} views`)
    : "";
  return [views, video.age].filter(Boolean).join(" · ");
}

function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "";
  const seconds = Math.round(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function formatCount(number) {
  if (!Number.isFinite(number) || number <= 0) return "";
  if (number >= 1e9) return `${(number / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
  if (number >= 1e6) return `${(number / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (number >= 1e3) return `${(number / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(number));
}

function relativeAge(timestamp) {
  const diff = Date.now() - Number(timestamp);
  if (!Number.isFinite(diff) || diff <= 0) return "Just now";
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function likeLabel(video) {
  if (!video || video.isUser) return "Like";
  const match = /^([\d.]+)([BMK])$/.exec(video.views || "");
  if (!match) return "Like";
  const multiplier = { B: 1e9, M: 1e6, K: 1e3 }[match[2]];
  return formatCount(parseFloat(match[1]) * multiplier * 0.006) || "Like";
}

function subscriberLabel(name) {
  if (!name) return "YouTube channel";
  const hash = hashString(name);
  const millions = 0.4 + (hash % 260) / 10;
  if (millions >= 10) return `${Math.round(millions)}M subscribers`;
  return `${millions.toFixed(1)}M subscribers`;
}

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 3200);
}

function clickWithoutModifiers(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function parseVideoId(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;

  let url;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/^m\./, "")
    .replace(/^music\./, "");

  let id = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] || null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      const match = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      if (match) id = match[1];
    }
  } else {
    return null;
  }

  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/* ---------- thumbnails ---------- */

function attachThumbnail(image) {
  if (!image || image.dataset.thumbWired === "1") return;
  image.dataset.thumbWired = "1";

  const id = image.dataset.thumbId;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
    image.classList.add("is-missing");
    return;
  }

  let step = 0;

  const load = () => {
    if (step >= THUMB_STEPS.length) {
      image.classList.add("is-missing");
      image.style.display = "none";
      return;
    }
    image.src = `https://i.ytimg.com/vi/${id}/${THUMB_STEPS[step]}.jpg`;
  };

  image.addEventListener("load", () => {
    // YouTube answers some missing sizes with a 120×90 grey placeholder.
    if (image.naturalWidth <= 120 || image.naturalHeight <= 90) {
      image.classList.remove("is-loaded");
      step += 1;
      load();
      return;
    }
    image.classList.add("is-loaded");
  });

  image.addEventListener("error", () => {
    step += 1;
    load();
  });

  load();
}

function wireThumbnails(root) {
  root.querySelectorAll(".thumb-img").forEach(attachThumbnail);
}

/* ---------- cards ---------- */

function cardMarkup(video, index = 0) {
  const loading = Boolean(video.loading);
  const safeTitle = escapeHtml(video.title || "");
  const safeAuthor = escapeHtml(video.author || "");
  const aria = loading
    ? "Loading video details"
    : `Play ${video.title || "video"} by ${video.author || "YouTube"}`;

  const badge = video.isUser
    ? '<span class="your-badge"><span class="dot"></span>Your preview</span>'
    : "";

  const dismiss = video.isUser
    ? `<button class="badge-dismiss" type="button" data-hide-badge
         aria-label="Hide the Your preview badge" title="Hide preview badge">
         <span class="icon">close</span>
       </button>`
    : "";

  const duration = !loading && video.duration
    ? `<span class="duration-badge">${escapeHtml(video.duration)}</span>`
    : "";

  const meta = loading
    ? `<div class="skeleton-line skeleton-title"></div>
       <div class="skeleton-line skeleton-title short"></div>
       <div class="skeleton-line skeleton-meta"></div>`
    : `<h3 class="card-title">${safeTitle}</h3>
       <div class="card-channel">${safeAuthor}</div>
       <div class="card-stats">${escapeHtml(statsText(video))}</div>`;

  const avatarName = video.author || "YouTube";
  const source = avatarSource(avatarName, video.avatar);
  const style = avatarStyle(avatarName, source);
  const avatarText = escapeHtml(initialsFor(avatarName));

  return `
    <div class="card-wrap${video.isUser ? " is-user" : ""}" data-card-id="${video.id}">
      <a class="card${video.isUser ? " is-user" : ""}${loading ? " is-loading" : ""}"
         href="https://www.youtube.com/watch?v=${video.id}"
         target="_blank" rel="noopener"
         data-id="${video.id}"
         aria-label="${escapeHtml(aria)}">
        <div class="thumb">
          <div class="thumb-fallback" aria-hidden="true"><span class="icon">play_arrow</span></div>
          <img class="thumb-img" data-thumb-id="${video.id}" alt="" loading="${index < 6 ? "eager" : "lazy"}" decoding="async">
          ${badge}
          ${duration}
        </div>
        <div class="card-meta">
          <span class="avatar" style="${escapeHtml(style)}">${avatarText}</span>
          <div class="meta-text">${meta}</div>
        </div>
      </a>
      ${dismiss}
    </div>`;
}

function skeletonCard() {
  return `
    <div class="card-wrap" aria-hidden="true">
      <div class="card is-loading">
        <div class="thumb"><div class="thumb-fallback"></div></div>
        <div class="card-meta">
          <span class="avatar"></span>
          <div class="meta-text">
            <div class="skeleton-line skeleton-title"></div>
            <div class="skeleton-line skeleton-title short"></div>
            <div class="skeleton-line skeleton-meta"></div>
          </div>
        </div>
      </div>
    </div>`;
}

/* ---------- feed rendering ---------- */

function localVideos() {
  const query = state.query.trim().toLowerCase();

  return state.order.filter((video) => {
    if (
      state.activeCategory !== "All"
      && !video.isUser
      && video.category !== state.activeCategory
    ) {
      return false;
    }
    if (!query || video.isUser) return true;
    return (video.title || "").toLowerCase().includes(query)
      || (video.author || "").toLowerCase().includes(query);
  });
}

function placeUserVideo(list) {
  const user = state.userVideo;
  const results = list.filter(
    (video) => !video.isUser && video.id !== user.id
  );
  if (!user) return results;

  // Keep the feed the same size as it would be without a preview: the pasted
  // video takes the place of one result instead of adding a stray card.
  if (results.length) results.pop();
  const at = Math.round(state.searchInsertFraction * results.length);
  results.splice(at, 0, user);
  return results;
}

function visibleVideos() {
  const live = state.live;
  if (
    live
    && !live.loading
    && !live.error
    && live.label === state.activeCategory
    && live.query === state.query
  ) {
    return placeUserVideo(live.videos);
  }

  if (state.activeCategory === "All" && !state.query.trim()) {
    return localVideos();
  }
  return placeUserVideo(localVideos());
}

function renderChips() {
  const items = [{ label: "All" }, ...TOPICS.filter((topic) => topic && topic.label)];
  chips.innerHTML = items.map((topic) => {
    const active = topic.label === state.activeCategory;
    return `<button class="chip${active ? " is-active" : ""}" type="button" role="tab"
      aria-selected="${active ? "true" : "false"}"
      data-category="${escapeHtml(topic.label)}">${escapeHtml(topic.label)}</button>`;
  }).join("");
}

function renderLiveBanner() {
  const live = state.live;
  if (!live || state.view !== "home") {
    liveBanner.hidden = true;
    liveBanner.innerHTML = "";
    return;
  }

  liveBanner.hidden = false;
  const query = escapeHtml(live.query);
  const label = escapeHtml(live.label || "");
  const isTopic = live.mode === "topic";
  const mixed = state.userVideo ? " — your preview is mixed in" : "";
  const liveCount = placeUserVideo(live.videos).filter((video) => !video.isUser).length;

  if (live.loading) {
    liveBanner.innerHTML = `
      <span class="icon is-spinning">progress_activity</span>
      <span>Loading <strong>${isTopic ? label : `“${query}”`}</strong> videos from YouTube…</span>`;
    return;
  }

  if (live.error) {
    liveBanner.innerHTML = `
      <span class="icon">cloud_off</span>
      <span>Couldn't load live videos ${isTopic ? `for <strong>${label}</strong>` : `for <strong>“${query}”</strong>`}. Showing matches from this page.</span>
      ${isTopic ? '<button class="banner-btn" type="button" data-retry-topic>Try again</button>' : ""}
      <button class="banner-btn" type="button" data-clear-live>Back to homepage</button>`;
    return;
  }

  liveBanner.innerHTML = isTopic
    ? `
      <span class="icon">public</span>
      <span><strong>${liveCount}</strong> <strong>${label}</strong> videos from YouTube, shuffled${mixed}</span>
      <button class="banner-btn" type="button" data-clear-live>Back to homepage</button>`
    : `
      <span class="icon">public</span>
      <span><strong>${liveCount}</strong> live results from YouTube for <strong>${query}</strong>${mixed}</span>
      <button class="banner-btn" type="button" data-clear-live>Back to homepage</button>`;
}

function renderGrid() {
  const videos = visibleVideos();
  const loading = Boolean(state.live && state.live.loading);
  const useSkeletons = loading && videos.length === 0;

  grid.innerHTML = useSkeletons
    ? Array.from({ length: 8 }, skeletonCard).join("")
    : videos.map(cardMarkup).join("");

  grid.hidden = state.view === "sections" || (videos.length === 0 && !useSkeletons);
  emptyState.hidden = state.view === "sections" || videos.length > 0 || useSkeletons;

  if (!emptyState.hidden) {
    const query = state.query.trim();
    emptyTitle.textContent = query ? `No videos found for “${query}”` : "No videos found";
    emptyText.textContent = query
      ? "Nothing matched on this page. Search all of YouTube instead."
      : "Try a different search or pick another topic.";
    emptyLink.hidden = !query;
    if (query) {
      emptyLink.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    }
  }

  if (!useSkeletons) wireThumbnails(grid);
}

function shelfMarkup(title, videos, options = {}) {
  if (!videos.length) return "";
  const subtitle = options.subtitle
    ? `<p class="shelf-sub">${escapeHtml(options.subtitle)}</p>`
    : "";
  const more = options.exploreCategory
    ? `<button class="shelf-more" type="button" data-open-category="${escapeHtml(options.exploreCategory)}">
         Explore <span class="icon">chevron_right</span>
       </button>`
    : "";

  return `
    <section class="shelf" data-shelf="${escapeHtml(title)}">
      <div class="shelf-head">
        <div>
          <h2 class="shelf-title">${escapeHtml(title)}</h2>
          ${subtitle}
        </div>
        ${more}
      </div>
      <div class="shelf-row" role="list">
        ${videos.map((video, index) => cardMarkup(video, index)).join("")}
      </div>
    </section>`;
}

function forYouVideos() {
  if (!state.forYouOrder) {
    const ids = shuffle(
      state.order.filter((video) => !video.isUser && !video.loading).map((video) => video.id)
    ).slice(0, 14);
    state.forYouOrder = ids;
    state.forYouUserAt = Math.floor(Math.random() * (ids.length + 1));
  }

  const byId = new Map(state.order.map((video) => [video.id, video]));
  const list = state.forYouOrder
    .map((id) => byId.get(id))
    .filter((video) => video && !video.loading);

  const user = state.order.find((video) => video.isUser && !video.loading);
  if (user) {
    if (list.length) list.pop();
    list.splice(Math.min(state.forYouUserAt, list.length), 0, user);
  }
  return list;
}

function renderSections() {
  const shelves = [
    shelfMarkup("For you", forYouVideos(), {
      subtitle: "Fresh picks, shuffled for this visit"
    })
  ];

  TOPICS.forEach((topic) => {
    const list = state.order.filter(
      (video) => video.category === topic.label && !video.loading
    );
    shelves.push(shelfMarkup(topic.label, list, { exploreCategory: topic.label }));
  });

  sections.innerHTML = shelves.join("");
  wireThumbnails(sections);
}

function applyView() {
  const sectionsMode = state.view === "sections";

  viewToggle.classList.toggle("is-active", sectionsMode);
  viewToggle.setAttribute("aria-pressed", sectionsMode ? "true" : "false");
  viewToggle.title = sectionsMode ? "Back to the main grid" : "Show category sections";
  viewToggle.setAttribute("aria-label", viewToggle.title);
  viewToggle.querySelector(".icon").textContent = sectionsMode ? "grid_view" : "view_agenda";

  sections.hidden = !sectionsMode;
  if (sectionsMode) {
    grid.hidden = true;
    emptyState.hidden = true;
    renderSections();
  } else {
    renderGrid();
  }

  renderLiveBanner();
}

function renderFeed() {
  renderChips();
  applyView();
}

function scrollToShelf(category) {
  if (category === "All") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const shelf = sections.querySelector(`[data-shelf="${category.replace(/["\\]/g, "\\$&")}"]`);
  if (shelf) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    shelf.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
}

function findVideo(id) {
  return state.order.find((video) => video.id === id)
    || VIDEOS.find((video) => video.id === id)
    || (state.live?.videos || []).find((video) => video.id === id)
    || null;
}

let flashTimer = null;

function scrollToUserCard() {
  const card = [...document.querySelectorAll(".card.is-user")]
    .find((element) => element.offsetParent !== null);
  if (!card) {
    if (state.userVideo) toast("Your video isn't on this page right now.");
    return;
  }

  const wrap = card.closest(".card-wrap") || card;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  wrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

  wrap.classList.remove("is-flash");
  void wrap.offsetWidth;
  wrap.classList.add("is-flash");
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => wrap.classList.remove("is-flash"), 2200);
}

/* ---------- live YouTube search (Piped mirrors) ---------- */

async function pipedRequest(path, timeout = 7000) {
  for (const base of PIPED_INSTANCES) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(`${base}${path}`, {
        signal: controller.signal,
        referrerPolicy: "no-referrer"
      });
      if (!response.ok) continue;
      const data = await response.json();
      if (data && (Array.isArray(data.items) || data.title)) return data;
    } catch {
      /* try the next mirror */
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

function toLiveVideo(item) {
  if (!item || item.type !== "stream" || item.isShort) return null;

  const match = /[?&]v=([A-Za-z0-9_-]{11})/.exec(item.url || "");
  const id = match ? match[1] : "";
  if (!id) return null;

  const seconds = Number(item.duration) || 0;
  if (seconds && (seconds < 60 || seconds > 7200)) return null;

  return {
    id,
    title: item.title || "Untitled video",
    author: item.uploaderName || "YouTube",
    views: Number(item.views) > 0 ? formatCount(item.views) : "",
    age: item.uploaded ? relativeAge(item.uploaded) : (item.uploadedDate || ""),
    duration: formatDuration(seconds),
    category: "Search",
    avatar: item.uploaderAvatar || "",
    live: true
  };
}

async function fetchYouTubeSearch(query, limit = 20) {
  const data = await pipedRequest(`/search?q=${encodeURIComponent(query)}&filter=videos`);
  if (!data) return null;
  return (data.items || []).map(toLiveVideo).filter(Boolean).slice(0, limit);
}

async function runLiveSearch(query) {
  const token = state.liveToken + 1;
  state.liveToken = token;
  state.live = {
    mode: "query",
    label: "All",
    query,
    videos: [],
    loading: true,
    error: false
  };
  if (state.view !== "home") setView("home");
  renderLiveBanner();
  renderGrid();

  const videos = await fetchYouTubeSearch(query, 20);
  if (token !== state.liveToken || state.query !== query) return;

  if (!videos) {
    state.live = {
      mode: "query",
      label: "All",
      query,
      videos: [],
      loading: false,
      error: true
    };
    renderLiveBanner();
    renderGrid();
    toast("Live YouTube search is unavailable. Try again later.");
    return;
  }

  state.live = {
    mode: "query",
    label: "All",
    query,
    videos: shuffle(videos),
    loading: false,
    error: false
  };
  renderLiveBanner();
  renderGrid();
  if (!videos.length) toast(`YouTube returned no videos for “${query}”.`);
}

/* ---------- topic feeds ---------- */

const TOPIC_QUERIES = {
  Gaming: "gaming 2026",
  Music: "new music 2026",
  Commentary: "video essay",
  Tech: "tech review 2026",
  Science: "science documentary",
  Comedy: "comedy sketch",
  Sports: "sports highlights 2026",
  Food: "cooking recipe"
};

function categoryVideos(category) {
  return state.order.filter(
    (video) => !video.isUser && !video.loading && video.category === category
  );
}

function mergeUnique(first, second) {
  const seen = new Set();
  const out = [];
  [...first, ...second].forEach((video) => {
    if (!video || seen.has(video.id)) return;
    seen.add(video.id);
    out.push(video);
  });
  return out;
}

async function activateCategory(category) {
  state.activeCategory = category;
  state.query = "";
  searchInput.value = "";
  state.liveToken += 1;
  state.live = null;
  state.searchInsertFraction = Math.random();
  renderChips();

  if (state.view !== "home") {
    setView("home");
  } else {
    renderGrid();
  }

  if (category === "All") {
    renderLiveBanner();
    return;
  }

  const token = state.liveToken;
  const cached = state.topicCache[category];

  if (cached) {
    state.live = {
      mode: "topic",
      label: category,
      query: "",
      videos: shuffle(mergeUnique(categoryVideos(category), cached)),
      loading: false,
      error: false
    };
    renderLiveBanner();
    renderGrid();
    return;
  }

  // Show this page's videos for the topic right away, then top them up live.
  state.live = {
    mode: "topic",
    label: category,
    query: "",
    videos: shuffle(categoryVideos(category)),
    loading: true,
    error: false
  };
  renderLiveBanner();
  renderGrid();

  const results = await fetchYouTubeSearch(TOPIC_QUERIES[category] || category, 24);
  if (token !== state.liveToken || state.activeCategory !== category) return;

  if (!results) {
    state.live = {
      mode: "topic",
      label: category,
      query: "",
      videos: [],
      loading: false,
      error: true
    };
    renderLiveBanner();
    renderGrid();
    return;
  }

  state.topicCache[category] = results;
  state.live = {
    mode: "topic",
    label: category,
    query: "",
    videos: shuffle(mergeUnique(categoryVideos(category), results)),
    loading: false,
    error: false
  };
  renderLiveBanner();
  renderGrid();
}

/* ---------- metadata ---------- */

async function fetchOembed(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetch(
      `https://noembed.com/embed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
      {
        signal: controller.signal,
        referrerPolicy: "no-referrer"
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const title = typeof data?.title === "string" ? data.title.trim() : "";
    const author = typeof data?.author_name === "string" ? data.author_name.trim() : "";

    if (!title || /^https?:\/\//i.test(title)) return null;
    return { title, author };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function loadYouTubeApi() {
  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve();
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    let settled = false;

    window.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
      if (typeof previousCallback === "function") {
        try { previousCallback(); } catch { /* ignore */ }
      }
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      if (!settled) {
        settled = true;
        reject(new Error("YouTube IFrame API failed to load"));
      }
    };
    document.head.appendChild(script);

    setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("YouTube IFrame API timed out"));
      }
    }, 8000);
  });

  ytApiPromise.catch(() => {
    ytApiPromise = null;
  });

  return ytApiPromise;
}

function fetchIframeMetadata(id) {
  return new Promise((resolve) => {
    let done = false;
    let player = null;
    const retries = [];
    let timeout = null;

    const wrap = document.createElement("div");
    wrap.className = "yt-hidden-player";
    wrap.setAttribute("aria-hidden", "true");
    const mount = document.createElement("div");
    wrap.appendChild(mount);
    document.body.appendChild(wrap);

    const finish = (data) => {
      if (done) return;
      done = true;
      if (timeout) clearTimeout(timeout);
      retries.forEach((timer) => clearTimeout(timer));
      try { player?.destroy(); } catch { /* ignore */ }
      wrap.remove();
      resolve(data || null);
    };

    const read = (finalAttempt) => {
      if (done) return;
      let data = null;
      let duration = 0;

      try { data = player?.getVideoData?.() || null; } catch { /* ignore */ }
      try { duration = player?.getDuration?.() || 0; } catch { /* ignore */ }

      if (data && data.title && (duration > 0 || finalAttempt)) {
        finish({
          title: String(data.title),
          author: data.author ? String(data.author) : "",
          duration: duration > 0 ? formatDuration(duration) : ""
        });
      }
    };

    timeout = setTimeout(() => finish(null), 7500);

    loadYouTubeApi().then(() => {
      if (done) return;
      try {
        player = new window.YT.Player(mount, {
          videoId: id,
          width: 200,
          height: 113,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            mute: 1,
            rel: 0,
            iv_load_policy: 3,
            origin: window.location.origin
          },
          events: {
            onReady: () => {
              read(false);
              if (!done) retries.push(setTimeout(() => read(false), 1200));
              if (!done) retries.push(setTimeout(() => read(false), 3000));
              if (!done) retries.push(setTimeout(() => read(true), 5600));
            },
            onError: () => finish(null)
          }
        });
      } catch {
        finish(null);
      }
    }).catch(() => finish(null));
  });
}

async function fetchPipedStream(id) {
  const data = await pipedRequest(`/streams/${id}`, 6000);
  if (!data || !data.title) return null;
  return {
    title: String(data.title),
    author: data.uploader ? String(data.uploader) : "",
    avatar: data.uploaderAvatar || "",
    duration: Number(data.duration) > 0 ? formatDuration(Number(data.duration)) : ""
  };
}

async function hydrateUserVideo(video, token) {
  const apply = (data) => {
    if (!data || token !== state.metaToken || state.userVideo !== video) return;
    if (data.title && !video.title) video.title = data.title;
    if (data.author && !video.author) video.author = data.author;
    if (data.avatar && !video.avatar) video.avatar = data.avatar;
    if (data.duration && !video.duration) video.duration = data.duration;
    if (video.title) video.loading = false;
    renderFeed();
  };

  await Promise.allSettled([
    fetchOembed(video.id).then(apply),
    fetchIframeMetadata(video.id).then(apply),
    fetchPipedStream(video.id).then(apply)
  ]);

  if (token !== state.metaToken || state.userVideo !== video) return;

  if (!video.title) {
    video.title = "Your video";
    video.author = "Your channel";
  }
  video.loading = false;
  renderFeed();
}

/* ---------- preview flow ---------- */

function setInvalid(message) {
  previewForm.classList.add("is-invalid");
  previewInput.setAttribute("aria-invalid", "true");
  previewInput.focus();
  toast(message);
  setTimeout(() => {
    previewForm.classList.remove("is-invalid");
  }, 2200);
}

function clearSearch() {
  state.query = "";
  state.live = null;
  state.liveToken += 1;
  searchInput.value = "";
}

function loadUserVideo(id) {
  if (state.userVideo && state.userVideo.id === id) {
    toast("That video is already on the homepage.");
    scrollToUserCard();
    return;
  }

  state.metaToken += 1;
  const token = state.metaToken;

  const video = {
    id,
    title: "",
    author: "",
    views: "No views",
    age: "Just now",
    duration: "",
    category: "All",
    isUser: true,
    loading: true
  };

  state.userVideo = video;
  clearSearch();
  state.activeCategory = "All";

  state.order = shuffle(VIDEOS.filter((item) => item.id !== id));
  // Keep the homepage the same length it had before the preview, so the pasted
  // video takes a slot instead of leaving an extra card at the bottom.
  if (state.order.length + 1 > VIDEOS.length) state.order.pop();
  const insertAt = Math.floor(Math.random() * (state.order.length + 1));
  state.order.splice(insertAt, 0, video);
  state.forYouOrder = null;

  renderFeed();
  clearBtn.hidden = false;
  updateFindButton();
  previewInput.blur();
  toast("Your video was added to a random spot.");
  setTimeout(scrollToUserCard, 120);

  hydrateUserVideo(video, token);
}

previewForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = previewInput.value.trim();

  if (!value) {
    setInvalid("Paste a YouTube link first.");
    return;
  }

  const id = parseVideoId(value);
  if (!id) {
    setInvalid("That doesn't look like a YouTube video link.");
    return;
  }

  previewForm.classList.remove("is-invalid");
  previewInput.removeAttribute("aria-invalid");
  loadUserVideo(id);
});

previewInput.addEventListener("input", () => {
  previewForm.classList.remove("is-invalid");
  previewInput.removeAttribute("aria-invalid");
});

previewInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    previewInput.value = "";
    previewInput.blur();
  }
});

clearBtn.addEventListener("click", () => {
  state.metaToken += 1;
  state.userVideo = null;
  clearBtn.hidden = true;
  updateFindButton();
  previewInput.value = "";
  state.order = shuffle(VIDEOS);
  state.forYouOrder = null;
  renderFeed();
  toast("Removed your video from the homepage.");
});

shuffleBtn.addEventListener("click", () => {
  state.order = shuffle(state.order);
  state.forYouOrder = null;
  state.searchInsertFraction = Math.random();

  if (state.live && !state.live.loading && !state.live.error && state.live.videos.length) {
    state.live = { ...state.live, videos: shuffle(state.live.videos) };
    renderLiveBanner();
    renderGrid();
    toast("Shuffled these results.");
    return;
  }

  if (state.view === "sections") {
    renderSections();
    toast("Shuffled every section.");
  } else {
    renderGrid();
    toast("Shuffled the homepage.");
  }
});

hideBarBtn.addEventListener("click", () => {
  document.body.classList.add("bar-hidden");
});

showBarBtn.addEventListener("click", () => {
  document.body.classList.remove("bar-hidden");
  previewInput.focus({ preventScroll: true });
});

document.getElementById("mobile-preview").addEventListener("click", () => {
  document.body.classList.remove("bar-hidden");
  previewInput.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
});

chips.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;

  const category = chip.dataset.category;

  if (state.view === "sections") {
    state.activeCategory = category;
    renderChips();
    scrollToShelf(category);
    return;
  }

  activateCategory(category);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

sections.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open-category]");
  if (!button) return;
  activateCategory(button.dataset.openCategory);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  state.query = query;

  if (!query) {
    state.live = null;
    state.liveToken += 1;
    renderLiveBanner();
    renderGrid();
    return;
  }

  if (state.view !== "home") setView("home");
  state.activeCategory = "All";
  state.searchInsertFraction = Math.random();
  renderChips();
  state.live = null;
  renderGrid();
  runLiveSearch(query);
});

searchInput.addEventListener("input", () => {
  if (!searchInput.value.trim() && state.query) {
    clearSearch();
    renderLiveBanner();
    renderGrid();
  }
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    clearSearch();
    renderLiveBanner();
    renderGrid();
    searchInput.blur();
  }
});

liveBanner.addEventListener("click", (event) => {
  if (event.target.closest("[data-retry-topic]")) {
    const category = state.activeCategory;
    delete state.topicCache[category];
    activateCategory(category);
    return;
  }

  if (!event.target.closest("[data-clear-live]")) return;

  state.activeCategory = "All";
  clearSearch();
  renderChips();
  renderLiveBanner();
  renderGrid();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

viewToggle.addEventListener("click", () => {
  setView(state.view === "sections" ? "home" : "sections");
});

function applyCols(cols) {
  const value = [3, 4, 5].includes(cols) ? cols : 3;
  ["layout-3", "layout-4", "layout-5"].forEach((name) => {
    document.body.classList.remove(name);
  });
  document.body.classList.add(`layout-${value}`);
  colsSwitch.querySelectorAll(".cols-btn").forEach((button) => {
    const active = Number(button.dataset.cols) === value;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  writePref("ytp:cols", String(value));
}

if (colsSwitch) {
  colsSwitch.addEventListener("click", (event) => {
    const button = event.target.closest(".cols-btn");
    if (!button) return;
    const cols = Number(button.dataset.cols);
    applyCols(cols);
    toast(`${cols} videos per row.`);
  });
}

function setView(view) {
  state.view = view === "sections" ? "sections" : "home";
  writePref("ytp:view", state.view);
  applyView();
}

function updateFindButton() {
  findPreviewBtn.hidden = !state.userVideo;
}

findPreviewBtn.addEventListener("click", () => {
  scrollToUserCard();
});

document.addEventListener("click", (event) => {
  const dismiss = event.target.closest("[data-hide-badge]");
  if (dismiss) {
    event.preventDefault();
    event.stopPropagation();
    state.badgeHidden = true;
    document.body.classList.add("badge-hidden");
    toast("Preview badge hidden. Refresh to bring it back.");
    return;
  }

  const categoryLink = event.target.closest("[data-category-link]");
  if (categoryLink) {
    event.preventDefault();
    activateCategory(categoryLink.dataset.categoryLink);
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const navTarget = event.target.closest("a[data-nav]");
  if (navTarget) event.preventDefault();

  const noop = event.target.closest("[data-noop]");
  if (noop) event.preventDefault();
});

/* ---------- lightbox ---------- */

function embedUrl(id, autoplay) {
  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    rel: "0",
    modestbranding: "1",
    playsinline: "1"
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

function relatedMarkup(video) {
  return `
    <button class="related-card" type="button" data-related-id="${video.id}"
      aria-label="Play ${escapeHtml(video.title || "video")}">
      <div class="related-thumb">
        <div class="thumb-fallback" aria-hidden="true"><span class="icon">play_arrow</span></div>
        <img class="thumb-img" data-thumb-id="${video.id}" alt="" loading="lazy" decoding="async">
        ${video.duration ? `<span class="duration-badge">${escapeHtml(video.duration)}</span>` : ""}
      </div>
      <div class="related-text">
        <div class="related-title">${escapeHtml(video.title || "Your video")}</div>
        <div class="related-meta">${escapeHtml(video.author || "YouTube")}</div>
        <div class="related-meta">${escapeHtml(statsText(video))}</div>
      </div>
    </button>`;
}

function destroyFrame() {
  if (frameTimer) {
    clearTimeout(frameTimer);
    frameTimer = null;
  }
  if (lbFrame) {
    lbFrame.remove();
    lbFrame = null;
  }
}

function playCurrentVideo() {
  if (!currentVideo) return;

  destroyFrame();
  playerPoster.disabled = true;
  playerPoster.classList.add("is-loading");

  const frame = document.createElement("iframe");
  frame.id = "lb-frame";
  frame.title = "YouTube video player";
  frame.setAttribute(
    "allow",
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  );
  frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  frame.allowFullscreen = true;
  frame.src = embedUrl(currentVideo.id, true);

  const reveal = () => {
    frame.removeEventListener("load", reveal);
    if (frame !== lbFrame) return;
    if (frameTimer) {
      clearTimeout(frameTimer);
      frameTimer = null;
    }
    playerPoster.hidden = true;
    playerPoster.disabled = false;
    playerPoster.classList.remove("is-loading");
  };

  frame.addEventListener("load", reveal);
  playerEl.appendChild(frame);
  lbFrame = frame;

  frameTimer = setTimeout(() => {
    frame.removeEventListener("load", reveal);
    frameTimer = null;
    playerPoster.disabled = false;
    playerPoster.classList.remove("is-loading");
  }, 9000);
}

function setPoster(video) {
  destroyFrame();
  posterMedia.querySelectorAll(".thumb-img").forEach((image) => image.remove());

  const image = document.createElement("img");
  image.className = "thumb-img poster-img";
  image.dataset.thumbId = video.id;
  image.alt = "";
  image.decoding = "async";
  posterMedia.appendChild(image);
  attachThumbnail(image);

  playerPoster.hidden = false;
  playerPoster.disabled = false;
  playerPoster.classList.remove("is-loading");
  playerPoster.setAttribute("aria-label", `Play ${video.title || "video"}`);
}

function updateLightbox(video) {
  currentVideo = video;

  setPoster(video);
  lbTitle.textContent = video.title || "Your video";
  paintAvatar(lbAvatar, video.author || "YouTube", video.avatar || "");
  lbAuthor.textContent = video.author || "YouTube";
  lbSubs.textContent = video.isUser ? "Your channel" : subscriberLabel(video.author);
  lbStats.textContent = statsText(video);
  lbDescText.textContent = video.isUser
    ? "You're previewing this video from its YouTube link. If it's unlisted, only people with the link can watch it. Playback is handled by YouTube."
    : "This is a static YouTube front-page demo. Playback is handled by YouTube; all rights belong to the video's creator.";
  lbWatch.href = `https://www.youtube.com/watch?v=${video.id}`;

  lbLike.classList.remove("is-active");
  lbLike.setAttribute("aria-pressed", "false");
  lbDislike.classList.remove("is-active");
  lbDislike.setAttribute("aria-pressed", "false");
  lbSubscribe.classList.remove("is-subscribed");
  lbSubscribe.textContent = "Subscribe";
  lbLikeCount.textContent = likeLabel(video);

  const seen = new Set([video.id]);
  const pool = [...state.order, ...(state.live?.videos || [])].filter((item) => {
    if (!item || item.loading || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });

  const related = shuffle(pool).slice(0, 8);
  lbRelated.innerHTML = related.map(relatedMarkup).join("")
    || '<p class="related-meta">No more videos.</p>';
  wireThumbnails(lbRelated);
}

function openVideo(video) {
  if (!video || video.loading) {
    toast("Still loading video details…");
    return;
  }

  dialog.showModal();
  document.body.classList.add("modal-open");
  dialog.scrollTop = 0;
  updateLightbox(video);
  lbClose.focus({ preventScroll: true });
}

document.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  if (!clickWithoutModifiers(event)) return;

  event.preventDefault();
  const video = findVideo(card.dataset.id);
  if (!video) return;
  openVideo(video);
});

playerPoster.addEventListener("click", playCurrentVideo);

lbClose.addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => {
  destroyFrame();
  playerPoster.hidden = false;
  document.body.classList.remove("modal-open");
  currentVideo = null;
});

lbLike.addEventListener("click", () => {
  const active = !lbLike.classList.contains("is-active");
  lbLike.classList.toggle("is-active", active);
  lbLike.setAttribute("aria-pressed", active ? "true" : "false");
  if (active) {
    lbDislike.classList.remove("is-active");
    lbDislike.setAttribute("aria-pressed", "false");
  }
});

lbDislike.addEventListener("click", () => {
  const active = !lbDislike.classList.contains("is-active");
  lbDislike.classList.toggle("is-active", active);
  lbDislike.setAttribute("aria-pressed", active ? "true" : "false");
  if (active) {
    lbLike.classList.remove("is-active");
    lbLike.setAttribute("aria-pressed", "false");
  }
});

lbSubscribe.addEventListener("click", () => {
  const subscribed = !lbSubscribe.classList.contains("is-subscribed");
  lbSubscribe.classList.toggle("is-subscribed", subscribed);
  lbSubscribe.textContent = subscribed ? "Subscribed" : "Subscribe";
});

lbShare.addEventListener("click", async () => {
  if (!currentVideo) return;
  const url = `https://www.youtube.com/watch?v=${currentVideo.id}`;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = url;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }
    toast("Video link copied.");
  } catch {
    toast("Couldn't copy the link.");
  }
});

lbRelated.addEventListener("click", (event) => {
  const button = event.target.closest("[data-related-id]");
  if (!button) return;
  const video = findVideo(button.dataset.relatedId);
  if (!video || video.loading) return;

  updateLightbox(video);
  dialog.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- boot ---------- */

function renderSidebarSubs() {
  const host = document.getElementById("side-subs");
  if (!host) return;

  const featured = Array.isArray(DATA.featured) ? DATA.featured.slice(0, 6) : [];
  host.innerHTML = featured.map((channel) => `
    <a class="side-channel" href="#" data-nav>
      <span class="avatar avatar-xs" data-avatar="${escapeHtml(channel.name)}"
        ${channel.avatar ? `data-avatar-src="${escapeHtml(channel.avatar)}"` : ""}></span>
      <span class="side-label">${escapeHtml(channel.name)}</span>
    </a>`).join("");
}

applyCols(Number(readPref("ytp:cols", "3")));
if (readPref("ytp:view", "home") === "sections") {
  state.view = "sections";
}

renderSidebarSubs();
paintStaticAvatars();
updateFindButton();

if (!VIDEOS.length) {
  emptyTitle.textContent = "Catalog failed to load";
  emptyText.textContent = "videos.js is missing or still empty. Run tools/update_videos.py and reload.";
  emptyState.hidden = false;
} else {
  state.order = shuffle(VIDEOS);
  renderFeed();
}
