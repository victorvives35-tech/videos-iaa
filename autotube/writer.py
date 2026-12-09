"""Pick a trending topic, research it on the web, and write an original long-form script."""
import json

import anthropic

from . import config

BETAS = ["server-side-fallback-2026-07-01"]

SCRIPT_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "required": ["topic", "title", "description", "tags", "thumbnail_text", "inspired_by", "sources", "chapters"],
    "properties": {
        "topic": {"type": "string", "description": "The subject in a few words"},
        "title": {"type": "string", "description": "YouTube title, under 70 characters, accurate, no clickbait lies"},
        "description": {"type": "string", "description": "2-3 sentence YouTube description"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "thumbnail_text": {"type": "string", "description": "2-4 punchy words for the thumbnail"},
        "inspired_by": {"type": "array", "items": {"type": "string"},
                        "description": "URLs or IDs of the trending videos that showed this topic is hot"},
        "sources": {"type": "array", "items": {"type": "string"}, "description": "URLs backing the facts"},
        "chapters": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "required": ["title", "scenes"],
                "properties": {
                    "title": {"type": "string"},
                    "scenes": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "additionalProperties": False,
                            "required": ["narration", "on_screen_text", "broll_query"],
                            "properties": {
                                "narration": {"type": "string"},
                                "on_screen_text": {"type": "string"},
                                "broll_query": {"type": "string"},
                            },
                        },
                    },
                },
            },
        },
    },
}


def _run(client: anthropic.Anthropic, **kwargs) -> anthropic.types.beta.BetaMessage:
    """Stream one request to completion, resuming server-tool turns that pause."""
    messages = list(kwargs.pop("messages"))
    container = None
    while True:
        extra = {"container": container} if container else {}
        with client.beta.messages.stream(
            model=config.CLAUDE_MODEL,
            max_tokens=64000,
            betas=BETAS,
            fallbacks="default",  # if a safety classifier declines, another model answers in the same call
            messages=messages,
            **extra,
            **kwargs,
        ) as stream:
            message = stream.get_final_message()
        if message.stop_reason == "pause_turn":
            messages.append({"role": "assistant", "content": message.content})
            container = message.container.id if message.container else container
            continue
        if message.stop_reason == "refusal":
            raise RuntimeError(f"Claude declined the request: {message.stop_details}")
        if message.stop_reason == "max_tokens":
            raise RuntimeError("Claude's answer was cut off at max_tokens")
        return message


def _text(message) -> str:
    return "".join(b.text for b in message.content if b.type == "text")


def research(candidates: list[dict], history: list[dict]) -> str:
    """Choose the topic and gather verified, current facts. Returns a research brief."""
    client = anthropic.Anthropic()
    if candidates:
        trend_block = ("These videos are gaining views fastest right now (from the YouTube Data API):\n"
                       + json.dumps(candidates, indent=1))
    else:
        trend_block = (f"No YouTube API data is available. Use web search to find which videos and topics "
                       f"have taken off on YouTube in the last {config.TREND_DAYS} days.")
    covered = [h["topic"] for h in history[-60:]]
    prompt = f"""You are the researcher for a YouTube channel about: {config.CHANNEL_NICHE}.

{trend_block}

Topics the channel already covered, which you must not repeat: {json.dumps(covered)}

Pick the one topic with the most momentum that fits the channel and can be told well as a narrated
documentary-style video of about {config.TARGET_MINUTES:.0f} minutes. The trending videos only tell us what people
want to watch: we will make our own, better video on the subject, never a copy of someone else's.
Skip topics that depend on one creator's personality or footage, such as challenges, vlogs, trailers or music.

Then research that topic with web search. Go to primary and reputable sources, and check dates: the video
must be right about what happened and when. Look for the angle, the context and the details that the existing
videos missed, since that is how ours gets better than theirs.

Reply with a research brief: the chosen topic and why it is hot (with the trending videos that show it),
the angle that will make our video better, and a thorough list of verified facts, numbers, dates, names and
quotes, each with its source URL. Mark anything uncertain or disputed as such."""
    message = _run(
        client,
        output_config={"effort": "high"},
        tools=[{"type": "web_search_20260318", "name": "web_search", "max_uses": 12}],
        messages=[{"role": "user", "content": prompt}],
    )
    return _text(message)


def write_script(brief: str) -> dict:
    """Turn the research brief into a scene-by-scene script."""
    client = anthropic.Anthropic()
    words = int(config.TARGET_MINUTES * 150)
    prompt = f"""Write the script for a narrated YouTube video for a channel about: {config.CHANNEL_NICHE}.

Research brief (the only facts you may state as fact):
<brief>
{brief}
</brief>

The narration will be read aloud by a text-to-speech voice over stock footage, with captions.

What makes it good:
- About {words} words of narration in total, so it runs around {config.TARGET_MINUTES:.0f} minutes. Length matters:
  viewers came for a long video, so do not come in short.
- The first 20 seconds hook the viewer with the most surprising true thing, then promise what they will learn.
- A clear story across 5 to 8 chapters, each one raising a question the next one answers. End with a takeaway
  and a short invitation to subscribe.
- Entirely original wording and structure. Explain, give context and add insight instead of listing facts.
- Accurate. Stay inside the brief, and say so when something is uncertain.
- Written for the ear: conversational, short sentences, no lists, no headings. Spell out anything a voice
  could trip on: write "ten gigapixels" and "about four billion dollars", avoid symbols, abbreviations
  and parentheses.

Each scene is 2 to 3 sentences of narration (roughly 12 to 20 seconds) with one visual:
- on_screen_text: a headline of at most 6 words that captures the scene.
- broll_query: 2 to 4 plain English words to search a stock footage library for a fitting clip
  (concrete and filmable, such as "night sky timelapse" or "scientist laboratory").

Also write the title, description, tags and thumbnail text. The title must be compelling and true."""
    message = _run(
        client,
        output_config={"effort": "high", "format": {"type": "json_schema", "schema": SCRIPT_SCHEMA}},
        messages=[{"role": "user", "content": prompt}],
    )
    return json.loads(_text(message))
