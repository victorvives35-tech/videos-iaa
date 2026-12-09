"""Find videos that are blowing up right now, using the YouTube Data API."""
import re
from datetime import datetime, timedelta, timezone

import requests

from . import config

API = "https://www.googleapis.com/youtube/v3"
SKIP_CATEGORIES = {"10", "17", "20"}  # music, sports, gaming: not remakeable as narrated explainers


def _get(path: str, **params) -> dict:
    r = requests.get(f"{API}/{path}", params={**params, "key": config.YOUTUBE_API_KEY}, timeout=30)
    r.raise_for_status()
    return r.json()


def _seconds(iso: str) -> int:
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


def _to_candidate(item: dict, source: str) -> dict | None:
    sn, st = item["snippet"], item.get("statistics", {})
    duration = _seconds(item.get("contentDetails", {}).get("duration", ""))
    if duration < 180 or sn.get("categoryId") in SKIP_CATEGORIES:
        return None
    published = datetime.fromisoformat(sn["publishedAt"].replace("Z", "+00:00"))
    hours = max((datetime.now(timezone.utc) - published).total_seconds() / 3600, 1)
    views = int(st.get("viewCount", 0))
    return {
        "video_id": item["id"],
        "title": sn["title"],
        "channel": sn["channelTitle"],
        "description": sn.get("description", "")[:400],
        "published_at": sn["publishedAt"],
        "duration_min": round(duration / 60, 1),
        "views": views,
        "views_per_hour": round(views / hours),
        "source": source,
    }


def find_trending() -> list[dict]:
    """Return recent long-form videos ranked by views per hour. Empty if no API key."""
    if not config.YOUTUBE_API_KEY:
        return []
    since = datetime.now(timezone.utc) - timedelta(days=config.TREND_DAYS)
    items: dict[str, tuple[dict, str]] = {}

    chart = _get("videos", part="snippet,statistics,contentDetails", chart="mostPopular",
                 regionCode=config.REGION, maxResults=50)
    for it in chart.get("items", []):
        items[it["id"]] = (it, "trending chart")

    for query in config.NICHE_QUERIES:
        found = _get("search", part="id", q=query, type="video", order="viewCount", maxResults=25,
                     publishedAfter=since.strftime("%Y-%m-%dT%H:%M:%SZ"), relevanceLanguage="en",
                     regionCode=config.REGION)
        ids = [f["id"]["videoId"] for f in found.get("items", []) if f["id"]["videoId"] not in items]
        if ids:
            detail = _get("videos", part="snippet,statistics,contentDetails", id=",".join(ids))
            for it in detail.get("items", []):
                items[it["id"]] = (it, f"search: {query}")

    candidates = []
    for it, source in items.values():
        c = _to_candidate(it, source)
        if c and datetime.fromisoformat(c["published_at"].replace("Z", "+00:00")) >= since:
            candidates.append(c)
    candidates.sort(key=lambda c: c["views_per_hour"], reverse=True)
    return candidates[:40]
