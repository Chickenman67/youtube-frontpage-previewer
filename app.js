/* YouTube Frontpage Previewer — 100% static, no build step. */

const VIDEOS = [
  {
    id: "dQw4w9WgXcQ",
    title: "Rick Astley - Never Gonna Give You Up (Official Video) (4K Remaster)",
    author: "Rick Astley",
    views: "1.7B",
    age: "16 years ago",
    duration: "3:33",
    category: "Music"
  },
  {
    id: "9bZkp7q19f0",
    title: "PSY - GANGNAM STYLE(강남스타일) M/V",
    author: "officialpsy",
    views: "5.4B",
    age: "13 years ago",
    duration: "4:13",
    category: "Music"
  },
  {
    id: "kJQP7kiw5Fk",
    title: "Luis Fonsi - Despacito ft. Daddy Yankee",
    author: "Luis Fonsi",
    views: "8.9B",
    age: "9 years ago",
    duration: "4:42",
    category: "Music"
  },
  {
    id: "JGwWNGJdvx8",
    title: "Ed Sheeran - Shape of You (Official Music Video)",
    author: "Ed Sheeran",
    views: "6.7B",
    age: "9 years ago",
    duration: "4:24",
    category: "Music"
  },
  {
    id: "OPf0YbXqDm0",
    title: "Mark Ronson - Uptown Funk (Official Video) ft. Bruno Mars",
    author: "Mark Ronson",
    views: "5.6B",
    age: "11 years ago",
    duration: "4:31",
    category: "Music"
  },
  {
    id: "RgKAFK5djSk",
    title: "Wiz Khalifa - See You Again ft. Charlie Puth [Official Video] Furious 7 Soundtrack",
    author: "Wiz Khalifa Music",
    views: "6.6B",
    age: "10 years ago",
    duration: "3:58",
    category: "Music"
  },
  {
    id: "fJ9rUzIMcZQ",
    title: "Queen – Bohemian Rhapsody (Official Video Remastered)",
    author: "Queen Official",
    views: "1.9B",
    age: "17 years ago",
    duration: "6:00",
    category: "Music"
  },
  {
    id: "CevxZvSJLk8",
    title: "Katy Perry - Roar",
    author: "Katy Perry",
    views: "4.1B",
    age: "12 years ago",
    duration: "4:30",
    category: "Music"
  },
  {
    id: "hT_nvWreIhg",
    title: "OneRepublic - Counting Stars",
    author: "OneRepublic",
    views: "4.2B",
    age: "12 years ago",
    duration: "4:44",
    category: "Music"
  },
  {
    id: "60ItHLz5WEA",
    title: "Alan Walker - Faded",
    author: "Alan Walker",
    views: "3.5B",
    age: "10 years ago",
    duration: "3:32",
    category: "Music"
  },
  {
    id: "kXYiU_JCYtU",
    title: "Numb (Official Music Video) [4K UPGRADE] – Linkin Park",
    author: "Linkin Park",
    views: "2.3B",
    age: "18 years ago",
    duration: "3:07",
    category: "Music"
  },
  {
    id: "e-ORhEE9VVg",
    title: "Taylor Swift - Blank Space",
    author: "Taylor Swift",
    views: "3.3B",
    age: "10 years ago",
    duration: "4:33",
    category: "Music"
  },
  {
    id: "4NRXx6U8ABQ",
    title: "The Weeknd - Blinding Lights (Official Video)",
    author: "The Weeknd",
    views: "2.1B",
    age: "6 years ago",
    duration: "4:23",
    category: "Music"
  },
  {
    id: "YQHsXMglC9A",
    title: "Adele - Hello (Official Music Video)",
    author: "Adele",
    views: "3.1B",
    age: "10 years ago",
    duration: "6:07",
    category: "Music"
  },
  {
    id: "2Vv-BfVoq4g",
    title: "Ed Sheeran - Perfect (Official Music Video)",
    author: "Ed Sheeran",
    views: "3.9B",
    age: "8 years ago",
    duration: "4:39",
    category: "Music"
  },
  {
    id: "djV11Xbc914",
    title: "a-ha - Take On Me (Official Video) [4K]",
    author: "a-ha",
    views: "1.9B",
    age: "15 years ago",
    duration: "3:49",
    category: "Music"
  },
  {
    id: "h6fcK_fRYaI",
    title: "The Egg - A Short Story",
    author: "Kurzgesagt – In a Nutshell",
    views: "42M",
    age: "7 years ago",
    duration: "8:00",
    category: "Animation"
  },
  {
    id: "arj7oStGLkU",
    title: "Inside the Mind of a Master Procrastinator | Tim Urban | TED",
    author: "TED",
    views: "74M",
    age: "10 years ago",
    duration: "14:04",
    category: "Education"
  },
  {
    id: "iG9CE55wbtY",
    title: "Do schools kill creativity? | Sir Ken Robinson | TED",
    author: "TED",
    views: "25M",
    age: "18 years ago",
    duration: "19:24",
    category: "Education"
  },
  {
    id: "5MgBikgcWnY",
    title: "The first 20 hours -- how to learn anything | Josh Kaufman | TEDxCSU",
    author: "TEDx Talks",
    views: "42M",
    age: "13 years ago",
    duration: "19:27",
    category: "Education"
  },
  {
    id: "aqz-KE-bpKQ",
    title: "Big Buck Bunny 60fps 4K - Official Blender Foundation Short Film",
    author: "Blender",
    views: "34M",
    age: "10 years ago",
    duration: "10:34",
    category: "Animation"
  },
  {
    id: "eRsGyueVLvQ",
    title: "Sintel - Open Movie by Blender Foundation",
    author: "Blender",
    views: "15M",
    age: "15 years ago",
    duration: "14:48",
    category: "Animation"
  },
  {
    id: "jNQXAC9IVRw",
    title: "Me at the zoo",
    author: "jawed",
    views: "350M",
    age: "20 years ago",
    duration: "0:19",
    category: "Animals"
  },
  {
    id: "M7lc1UVf-VE",
    title: "YouTube Developers Live: Embedded Web Player Customization",
    author: "Google for Developers",
    views: "1.4M",
    age: "12 years ago",
    duration: "33:41",
    category: "Computer programming"
  },
  {
    id: "TLkA0RELQ1g",
    title: "Elephants Dream",
    author: "Blender",
    views: "8M",
    age: "18 years ago",
    duration: "10:53",
    category: "Animation"
  },
  {
    id: "8jPQjjsBbIc",
    title: "How to stay calm when you know you'll be stressed | Daniel Levitin | TED",
    author: "TED",
    views: "8.7M",
    age: "11 years ago",
    duration: "12:21",
    category: "Education"
  }
];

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

const AVATARS = {
  "Rick Astley": "assets/avatars/rick-astley.jpg",
  "officialpsy": "assets/avatars/officialpsy.jpg",
  "Luis Fonsi": "assets/avatars/luis-fonsi.jpg",
  "Ed Sheeran": "assets/avatars/ed-sheeran.jpg",
  "Mark Ronson": "assets/avatars/mark-ronson.jpg",
  "Wiz Khalifa Music": "assets/avatars/wiz-khalifa-music.jpg",
  "Queen Official": "assets/avatars/queen-official.jpg",
  "Katy Perry": "assets/avatars/katy-perry.jpg",
  "OneRepublic": "assets/avatars/onerepublic.jpg",
  "Alan Walker": "assets/avatars/alan-walker.jpg",
  "Linkin Park": "assets/avatars/linkin-park.jpg",
  "Taylor Swift": "assets/avatars/taylor-swift.jpg",
  "The Weeknd": "assets/avatars/the-weeknd.jpg",
  "Adele": "assets/avatars/adele.jpg",
  "a-ha": "assets/avatars/a-ha.jpg",
  "Kurzgesagt – In a Nutshell": "assets/avatars/kurzgesagt.jpg",
  "TED": "assets/avatars/ted.jpg",
  "TEDx Talks": "assets/avatars/tedx-talks.jpg",
  "Blender": "assets/avatars/blender.jpg",
  "jawed": "assets/avatars/jawed.jpg",
  "Google for Developers": "assets/avatars/google-for-developers.jpg"
};

const THUMB_STEPS = ["hq720", "sddefault", "hqdefault", "mqdefault"];

const state = {
  userVideo: null,
  order: [],
  activeCategory: "All",
  query: "",
  metaToken: 0
};

const grid = document.getElementById("grid");
const chips = document.getElementById("chips");
const emptyState = document.getElementById("empty-state");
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

function paintAvatar(element, name) {
  const source = AVATARS[name];

  if (source) {
    element.textContent = "";
    element.classList.add("has-photo");
    element.style.background = `#272727 url("${source}") center / cover no-repeat`;
    return;
  }

  element.classList.remove("has-photo");
  element.textContent = initialsFor(name);
  element.style.background = avatarGradient(name || "YouTube");
}

function paintStaticAvatars() {
  document.querySelectorAll("[data-avatar]").forEach((element) => {
    paintAvatar(element, element.dataset.avatar);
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
  if (!Number.isFinite(number) || number <= 0) return "Like";
  if (number >= 1e9) return `${(number / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
  if (number >= 1e6) return `${(number / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (number >= 1e3) return `${(number / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(number));
}

function likeLabel(video) {
  if (!video || video.isUser) return "Like";
  const match = /^([\d.]+)([BMK])$/.exec(video.views || "");
  if (!match) return "Like";
  const multiplier = { B: 1e9, M: 1e6, K: 1e3 }[match[2]];
  return formatCount(parseFloat(match[1]) * multiplier * 0.006);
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

/* ---------- homepage rendering ---------- */

function cardMarkup(video, index) {
  const loading = Boolean(video.loading);
  const safeTitle = escapeHtml(video.title || "");
  const safeAuthor = escapeHtml(video.author || "");
  const aria = loading
    ? "Loading video details"
    : `Play ${video.title || "video"} by ${video.author || "YouTube"}`;

  const badge = video.isUser
    ? '<span class="your-badge"><span class="dot"></span>Your preview</span>'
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
  const avatarStyle = avatarGradient(avatarName);
  const avatarText = escapeHtml(initialsFor(avatarName));

  return `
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
        <span class="avatar" style="background:${avatarStyle}">${avatarText}</span>
        <div class="meta-text">${meta}</div>
      </div>
    </a>`;
}

function visibleVideos() {
  const query = state.query.trim().toLowerCase();

  return state.order.filter((video) => {
    if (state.activeCategory !== "All") {
      if (video.isUser || video.category !== state.activeCategory) return false;
    }
    if (!query) return true;
    return (video.title || "").toLowerCase().includes(query)
      || (video.author || "").toLowerCase().includes(query);
  });
}

function renderGrid() {
  const videos = visibleVideos();
  grid.innerHTML = videos.map(cardMarkup).join("");
  grid.hidden = videos.length === 0;
  emptyState.hidden = videos.length > 0;
  wireThumbnails(grid);
}

function renderChips() {
  chips.querySelectorAll(".chip").forEach((chip) => {
    const active = chip.dataset.category === state.activeCategory;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-selected", active ? "true" : "false");
  });
}

function findVideo(id) {
  return state.order.find((video) => video.id === id)
    || VIDEOS.find((video) => video.id === id)
    || null;
}

function scrollToUserCard() {
  const card = grid.querySelector(".card.is-user");
  if (!card) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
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

async function hydrateUserVideo(video, token) {
  const apply = (data) => {
    if (!data || token !== state.metaToken || state.userVideo !== video) return;
    if (data.title && !video.title) video.title = data.title;
    if (data.author && !video.author) video.author = data.author;
    if (data.duration) video.duration = data.duration;
    if (video.title) video.loading = false;
    renderGrid();
  };

  await Promise.allSettled([
    fetchOembed(video.id).then(apply),
    fetchIframeMetadata(video.id).then(apply)
  ]);

  if (token !== state.metaToken || state.userVideo !== video) return;

  if (!video.title) {
    video.title = "Your video";
    video.author = "Your channel";
  }
  video.loading = false;
  renderGrid();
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
  state.query = "";
  state.activeCategory = "All";
  searchInput.value = "";
  renderChips();

  state.order = shuffle(VIDEOS.filter((item) => item.id !== id));
  const insertAt = Math.floor(Math.random() * (state.order.length + 1));
  state.order.splice(insertAt, 0, video);

  renderGrid();
  clearBtn.hidden = false;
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
  previewInput.value = "";
  state.order = shuffle(VIDEOS);
  renderGrid();
  toast("Removed your video from the homepage.");
});

shuffleBtn.addEventListener("click", () => {
  state.order = shuffle(state.order);
  renderGrid();
  toast("Shuffled the homepage.");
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
  state.activeCategory = chip.dataset.category;
  renderChips();
  renderGrid();
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = searchInput.value.trim();
  renderGrid();
});

searchInput.addEventListener("input", () => {
  if (!searchInput.value.trim() && state.query) {
    state.query = "";
    renderGrid();
  }
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchInput.value = "";
    state.query = "";
    renderGrid();
    searchInput.blur();
  }
});

document.addEventListener("click", (event) => {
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
  paintAvatar(lbAvatar, video.author || "YouTube");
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

  const pool = state.order.filter((item) => item.id !== video.id && !item.loading);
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

paintStaticAvatars();
state.order = shuffle(VIDEOS);
renderChips();
renderGrid();
