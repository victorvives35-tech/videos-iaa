"""Publish to YouTube with a stored OAuth refresh token (no browser needed at run time)."""
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

from . import config


def configured() -> bool:
    return bool(config.YT_CLIENT_ID and config.YT_CLIENT_SECRET and config.YT_REFRESH_TOKEN)


def _stamp(t: float) -> str:
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60}:{t % 60:02d}"


def build_description(script: dict, chapters: list[dict]) -> str:
    parts = [script["description"].strip(), ""]
    if len(chapters) >= 3:  # YouTube needs at least three chapters, the first at 0:00
        parts += ["Chapters:"] + [f"{_stamp(c['start'])} {c['title']}" for c in chapters] + [""]
    if script.get("sources"):
        parts += ["Sources:"] + script["sources"][:12] + [""]
    parts.append("This video is narrated with a synthetic voice.")
    return "\n".join(parts)[:4900]


def upload(video: Path, thumbnail: Path, script: dict, chapters: list[dict]) -> str:
    creds = Credentials(
        None,
        refresh_token=config.YT_REFRESH_TOKEN,
        client_id=config.YT_CLIENT_ID,
        client_secret=config.YT_CLIENT_SECRET,
        token_uri="https://oauth2.googleapis.com/token",
    )
    youtube = build("youtube", "v3", credentials=creds, cache_discovery=False)
    tags, size = [], 0
    for tag in script.get("tags", []):  # YouTube caps tags at 500 characters in total
        size += len(tag) + 3
        if size > 480:
            break
        tags.append(tag)
    body = {
        "snippet": {
            "title": script["title"][:100],
            "description": build_description(script, chapters),
            "tags": tags,
            "categoryId": config.YT_CATEGORY,
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {"privacyStatus": config.YT_PRIVACY, "selfDeclaredMadeForKids": False},
    }
    request = youtube.videos().insert(
        part="snippet,status", body=body,
        media_body=MediaFileUpload(str(video), chunksize=16 << 20, resumable=True, mimetype="video/mp4"),
    )
    response = None
    while response is None:
        status, response = request.next_chunk(num_retries=5)
        if status:
            print(f"  uploaded {status.progress():.0%}")
    video_id = response["id"]
    try:
        youtube.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(thumbnail))).execute()
    except HttpError as e:
        # Custom thumbnails need a phone-verified channel; the video itself is already up.
        print(f"  thumbnail not set: {e}")
    return video_id
