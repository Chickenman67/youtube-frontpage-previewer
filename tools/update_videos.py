#!/usr/bin/env python3
"""Refresh the homepage catalog with recent, real YouTube videos.

Usage:
    python tools/update_videos.py              # refresh every topic
    python tools/update_videos.py --topic music
    python tools/update_videos.py --per-topic 8

The script reads public YouTube search pages (no API key), keeps the newest
well-watched long-form videos for each topic, downloads channel avatars into
assets/avatars/, and rewrites videos.js.

Only the standard library is used, so there is nothing to install.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets" / "avatars"
OUTPUT = ROOT / "videos.js"

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

TOPICS = [
    {
        "id": "gaming",
        "label": "Gaming",
        "queries": ["gaming 2026", "new game releases 2026", "game review 2026"],
        "keywords": [
            "game", "gaming", "gameplay", "xbox", "playstation", "nintendo",
            "pc", "esports", "gamer", "review", "dlc", "patch",
        ],
    },
    {
        "id": "music",
        "label": "Music",
        "queries": ["new music 2026 official video", "music video 2026", "new song 2026"],
        "keywords": [
            "official video", "music video", "official music", "ft.", "feat",
            "lyrics", "song", "remix", "album", "single", "mv", "live session",
        ],
    },
    {
        "id": "commentary",
        "label": "Commentary",
        "queries": ["video essay 2026", "analysis video essay", "video essay"],
        "keywords": [
            "essay", "commentary", "analysis", "breakdown", "explained",
            "why ", "opinion", "deep dive", "retrospective", "the problem with",
        ],
    },
    {
        "id": "tech",
        "label": "Tech",
        "queries": ["tech review 2026", "new tech 2026", "gadget review"],
        "keywords": [
            "tech", "review", "iphone", "android", "laptop", "gpu", "cpu",
            "ai ", "gadget", "smartphone", "camera", "headphones", "hands-on",
        ],
    },
    {
        "id": "science",
        "label": "Science",
        "queries": ["science explained 2026", "space documentary 2026", "science documentary"],
        "keywords": [
            "science", "space", "nasa", "physics", "biology", "quantum",
            "telescope", "explained", "documentary", "universe", "rocket",
            "experiment", "ocean", "brain",
        ],
    },
    {
        "id": "comedy",
        "label": "Comedy",
        "queries": ["comedy sketch 2026", "funny video 2026", "stand up comedy 2026"],
        "keywords": [
            "comedy", "sketch", "funny", "stand-up", "stand up", "parody",
            "prank", "joke", "humor", "humour", "roast", "crowd work",
        ],
    },
    {
        "id": "sports",
        "label": "Sports",
        "queries": ["sports highlights 2026", "football highlights 2026", "nba highlights 2026"],
        "keywords": [
            "highlight", "highlights", " vs ", "goal", "match", "nba", "nfl",
            "football", "soccer", "f1", "ufc", "boxing", "sports", "game 7",
            "playoffs", "touchdown", "dunk",
        ],
    },
    {
        "id": "food",
        "label": "Food",
        "queries": ["cooking video 2026", "food review 2026", "recipe video"],
        "keywords": [
            "recipe", "cooking", "cook", "food", "kitchen", "bake", "baking",
            "taste", "restaurant", "meal", "chef", "eat", "foodie", "street food",
        ],
    },
]

VIDEO_FILTER = "EgIQAQ%3D%3D"  # YouTube search filter: Videos only.

UNIT_SECONDS = {
    "second": 1,
    "minute": 60,
    "hour": 3600,
    "day": 86400,
    "week": 604800,
    "month": 2629800,
    "year": 31557600,
}

AGE_PATTERN = re.compile(
    r"(\d+)\s*(mo|second|minute|hour|day|week|month|year|s|m|h|d|w|y)s?\s*ago",
    re.IGNORECASE,
)

AGE_UNIT_ALIASES = {
    "s": "second",
    "m": "minute",
    "h": "hour",
    "d": "day",
    "w": "week",
    "mo": "month",
    "y": "year",
}


def request_text(url: str, timeout: int = 30) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept-Language": "en-US,en;q=0.9",
            "Accept": "text/html,application/xhtml+xml",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


def request_bytes(url: str, timeout: int = 30) -> tuple[bytes, str]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "image/avif,image/webp,image/*,*/*"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read(), response.headers.get("Content-Type", "")


def walk(node):
    """Yield every dict in a nested JSON tree."""
    if isinstance(node, dict):
        yield node
        for value in node.values():
            yield from walk(value)
    elif isinstance(node, list):
        for value in node:
            yield from walk(value)


def text_of(value) -> str:
    if not value:
        return ""
    if isinstance(value, str):
        return value
    if "simpleText" in value:
        return value["simpleText"]
    return "".join(run.get("text", "") for run in value.get("runs", []))


def parse_views(raw: str) -> int:
    cleaned = (raw or "").replace(",", "").strip()
    match = re.search(r"([\d.]+)\s*([KMB]?)", cleaned, re.IGNORECASE)
    if not match:
        return 0
    value = float(match.group(1))
    suffix = match.group(2).upper()
    multiplier = {"": 1, "K": 1_000, "M": 1_000_000, "B": 1_000_000_000}[suffix]
    return int(value * multiplier)


def format_views(total: int) -> str:
    if total >= 1_000_000_000:
        return f"{trim(total / 1_000_000_000)}B"
    if total >= 1_000_000:
        return f"{trim(total / 1_000_000)}M"
    if total >= 1_000:
        return f"{trim(total / 1_000)}K"
    return str(total)


def trim(value: float) -> str:
    text = f"{value:.1f}"
    return text[:-2] if text.endswith(".0") else text


def format_age(raw: str) -> tuple[str, float]:
    """Return (human age, age in days)."""
    match = AGE_PATTERN.search(raw or "")
    if not match:
        return (raw or "recently"), 9999.0
    amount = int(match.group(1))
    unit = match.group(2).lower()
    unit = AGE_UNIT_ALIASES.get(unit, unit)
    seconds = amount * UNIT_SECONDS.get(unit, 86400)
    days = seconds / 86400
    label = unit if amount == 1 else f"{unit}s"
    return f"{amount} {label} ago", days


def parse_duration(raw: str) -> int:
    parts = [int(part) for part in re.findall(r"\d+", raw or "")]
    if not parts:
        return 0
    seconds = 0
    for part in parts:
        seconds = seconds * 60 + part
    return seconds


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_only.lower()).strip("-")
    return slug[:48] or "channel"


def search_videos(query: str) -> list[dict]:
    url = (
        "https://www.youtube.com/results?"
        + urllib.parse.urlencode({"search_query": query, "sp": VIDEO_FILTER})
    )
    html = request_text(url)
    match = re.search(r"var ytInitialData = (\{.+?\});</script>", html, re.S)
    if not match:
        raise RuntimeError("YouTube returned a page without ytInitialData")
    data = json.loads(match.group(1))

    results = []
    for node in walk(data):
        renderer = node.get("videoRenderer")
        if not renderer:
            continue

        title = text_of(renderer.get("title")).strip()
        channel = text_of(renderer.get("ownerText")).strip()
        length = text_of(renderer.get("lengthText")).strip()
        views_text = text_of(renderer.get("viewCountText")).strip()
        published = text_of(renderer.get("publishedTimeText")).strip()
        video_id = renderer.get("videoId", "")

        if not (title and channel and length and video_id):
            continue
        if len(video_id) != 11:
            continue

        age, age_days = format_age(published)
        thumbnail = None
        thumb_node = renderer.get("channelThumbnailSupportedRenderers")
        if thumb_node:
            for link in walk(thumb_node):
                thumbs = link.get("thumbnails")
                if thumbs:
                    thumbnail = thumbs[-1].get("url")
                    break

        results.append(
            {
                "id": video_id,
                "title": title,
                "author": channel,
                "views": format_views(parse_views(views_text)),
                "age": age,
                "age_days": age_days,
                "duration": length,
                "duration_seconds": parse_duration(length),
                "avatar_remote": thumbnail,
            }
        )

    return results


def acceptable(video: dict) -> bool:
    duration = video["duration_seconds"]
    views = parse_views(video["views"])
    return 90 <= duration <= 3600 and views >= 20_000 and video["age_days"] <= 400


def relevant(video: dict, keywords: list[str]) -> bool:
    haystack = f" {video['title']} {video['author']} ".lower()
    return any(keyword in haystack for keyword in keywords)


def download_avatar(url: str, slug: str) -> str | None:
    if not url:
        return None
    ASSETS.mkdir(parents=True, exist_ok=True)
    target = ASSETS / f"{slug}.jpg"
    if target.exists() and target.stat().st_size > 500:
        return f"assets/avatars/{target.name}"
    try:
        payload, content_type = request_bytes(url)
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        print(f"    avatar failed ({error}): {slug}")
        return None
    if not content_type.startswith("image/") or len(payload) < 500:
        return None
    target.write_bytes(payload)
    return f"assets/avatars/{target.name}"


def build(topic_filter: str | None, per_topic: int) -> None:
    target_label = None
    if topic_filter:
        for topic in TOPICS:
            if topic["id"] == topic_filter or topic["label"].lower() == topic_filter:
                target_label = topic["label"]
                break
        if not target_label:
            sys.exit(f"Unknown topic “{topic_filter}”. Choose one of: " + ", ".join(t['id'] for t in TOPICS))

    previous: dict = {}
    if OUTPUT.exists():
        try:
            raw = OUTPUT.read_text(encoding="utf-8")
            previous = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
            print(f"Replacing {OUTPUT.name} ({len(raw)} bytes)")
        except (OSError, ValueError):
            previous = {}

    channels: dict[str, str] = dict(previous.get("channels") or {})
    videos: list[dict] = []
    used_ids: set[str] = set()
    topics: list[dict] = []

    # A partial run keeps every other category untouched.
    if target_label:
        for video in previous.get("videos") or []:
            if video.get("category") != target_label:
                videos.append(video)
                used_ids.add(video["id"])

    for topic in TOPICS:
        if topic_filter and topic["label"] != target_label:
            continue

        collected: list[dict] = []
        for query in topic["queries"]:
            print(f"[{topic['label']}] searching: {query}")
            try:
                results = search_videos(query)
            except (urllib.error.URLError, RuntimeError, json.JSONDecodeError, OSError) as error:
                print(f"    search failed: {error}")
                continue
            for video in results:
                if video["id"] in used_ids or not acceptable(video):
                    continue
                if not relevant(video, topic["keywords"]):
                    continue
                used_ids.add(video["id"])
                collected.append(video)
            time.sleep(0.8)

        # Half the shelf is the newest uploads, half is what people actually watched.
        collected.sort(key=lambda item: item["age_days"])
        fresh_count = max(1, per_topic // 2)
        chosen = collected[:fresh_count]
        rest = [video for video in collected if video not in chosen]
        rest.sort(key=lambda video: parse_views(video["views"]), reverse=True)
        chosen.extend(rest[: per_topic - len(chosen)])

        if not chosen:
            print(f"    no usable results for {topic['label']}")
            continue

        for video in chosen:
            slug = slugify(video["author"])
            avatar_path = channels.get(video["author"])
            if avatar_path is None:
                avatar_path = download_avatar(video.pop("avatar_remote"), slug)
                if avatar_path:
                    channels[video["author"]] = avatar_path
            else:
                video.pop("avatar_remote", None)

            videos.append(
                {
                    "id": video["id"],
                    "title": video["title"],
                    "author": video["author"],
                    "views": video["views"],
                    "age": video["age"],
                    "duration": video["duration"],
                    "category": topic["label"],
                    **({"avatar": avatar_path} if avatar_path else {}),
                }
            )

        print(f"    kept {len(chosen)} of {len(collected)} for {topic['label']}")

    if not videos:
        sys.exit("No videos collected; videos.js was left unchanged.")

    used_authors = {video["author"] for video in videos}
    channels = {name: path for name, path in channels.items() if name in used_authors}

    # Sidebar subscriptions: the first channel of each shelf, as long as we have a photo.
    featured: list[dict] = []
    for topic in TOPICS:
        if len(featured) >= 6:
            break
        first = next(
            (video for video in videos if video["category"] == topic["label"] and video.get("avatar")),
            None,
        )
        if first and first["author"] not in [item["name"] for item in featured]:
            featured.append({"name": first["author"], "avatar": first["avatar"]})
    topics = [
        {"id": topic["id"], "label": topic["label"]}
        for topic in TOPICS
        if any(video["category"] == topic["label"] for video in videos)
    ]

    payload = {
        "updated": dt.date.today().isoformat(),
        "topics": topics,
        "channels": channels,
        "featured": featured,
        "videos": videos,
    }

    body = (
        "/* Generated by tools/update_videos.py. Re-run the script to refresh. */\n"
        "window.YT_PREVIEW_DATA = "
        + json.dumps(payload, indent=2, ensure_ascii=False)
        + ";\n"
    )
    OUTPUT.write_text(body, encoding="utf-8")
    print(f"Wrote {OUTPUT} with {len(videos)} videos and {len(channels)} avatars.")

    # Remove avatars that this run did not produce.
    keep = {Path(path).name for path in channels.values()}
    removed = 0
    for file in ASSETS.glob("*.jpg"):
        if file.name not in keep:
            file.unlink()
            removed += 1
    if removed:
        print(f"Pruned {removed} stale avatar(s).")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--topic", help="only refresh one topic (id or label)")
    parser.add_argument("--per-topic", type=int, default=6, help="videos per topic (default 6)")
    args = parser.parse_args()
    build(args.topic, max(1, args.per_topic))


if __name__ == "__main__":
    main()
