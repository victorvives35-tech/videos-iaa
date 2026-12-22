#!/usr/bin/env python3
"""Generate docs/SCRIPT.md, docs/SHOT_LIST.md and docs/YOUTUBE.md from the timeline and the cue sheet.
   node src/render/cues.cjs && python3 script/make_docs.py"""
import json, re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, f'{ROOT}/script'); import filmcfg as FC   # FILM=2 … selects another film (its texts are in script/film2/docs_text.py)
TL = json.load(open(f'{ROOT}/{FC.TIMELINE}')); SC = json.load(open(f'{ROOT}/{FC.SCRIPT}'))
cues = json.load(open(f'{ROOT}/{FC.CUES}')) if os.path.exists(f'{ROOT}/{FC.CUES}') else []
mmap = json.load(open(f'{ROOT}/{FC.MUSIC_MAP}'))
DOCS = f'{ROOT}/{FC.DOCS}'; os.makedirs(DOCS, exist_ok=True)
X = None
if FC.FILM != '1':
    sys.path.insert(0, f'{ROOT}/script/film{FC.FILM}'); import docs_text as X
B, SECS = TL['beats'], TL['sections']
norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower())
def fmt(t, dec=1): m = int(t // 60); s = t - 60 * m; return f'{m}:{s:04.1f}' if dec else f'{m}:{int(s):02d}'
MOOD = {'hook': 'dreamy pad that turns sour, then a sneaky pizzicato groove', 'groove': 'sneaky pizzicato-and-marimba groove', 'movie_parody': 'bombastic movie-trailer burst (timpani, low brass)',
  'dark_drone': 'dark drone with one lonely piano note', 'sting': 'boot-up jingle', 'cosy_mischief': 'cosy, mischievous shuffle', 'classroom': 'light glockenspiel “let’s be factual” cue',
  'sunny_bounce': 'sunny whistle-and-shaker bounce', 'office': 'wood-block office groove', 'sneaky_minor': 'sneaky minor-key tick-tock', 'party': 'loud party beat with claps',
  'eerie': 'sparse, eerie pad with a heartbeat pulse', 'holiday': 'ukulele holiday strum', 'noir': 'brushed-drum noir with walking bass', 'tender': 'warm pad and electric piano (the emotional theme)',
  'comedy_bounce': 'bouncy comedy cue', 'wonder': 'airy, wide-eyed arpeggios', 'gameshow': 'brassy game-show stabs', 'tension': 'ticking, rising tension', 'finale': 'full reprise of the emotional theme',
  'quiet': 'near silence', 'outro': 'jingle and one last ding'}
if X: MOOD.update(X.MOOD)
def pos(p):
    if p.startswith('sting:'): return next(s for s in SECS if s['id'] == int(p[6:]))['sting']['start']
    if p == 'outro': return TL['outro']['start']
    if '@' in p:
        b, w = p.split('@'); return next((x[1] for x in B[b]['words'] if norm(x[0]) == norm(w)), B[b]['start'])
    return B[p]['start']
music = sorted((pos(p), m) for p, m in mmap)
def mood_at(t):
    cur = music[0][1]
    for a, m in music:
        if a <= t + 0.05: cur = m
    return cur
allw = sorted((w[1], w[0], bid) for bid, b in B.items() for w in b['words'])
def said(a, b): return ' '.join(w for s, w, _ in allw if a - 0.04 <= s < b - 0.04)
def sec_of(t): return max((s for s in SECS if s['start'] <= t + 1e-6), key=lambda s: s['start'])

# ── SCRIPT.md ──
nwords = sum(len(b['text'].split()) for b in B.values())
out = [f'# {X.TITLE if X else "What Happens When AI Takes Over the World?"} — narration script', '',
       f'{nwords} spoken words · running time {fmt(TL["total"], 0)} · voice: warm, dry, conversational (ElevenLabs “Chris”).',
       X.SCRIPT_NOTE if X else 'Everything is a hypothetical; the reality-check beats (2.4, 3.10, 4.10, 6.5 and the tags in 5.6 / 8.7) say what is real today.', '']
for s in SECS:
    out += [f'## {s["id"]}. {s["title"]}  ·  {fmt(s["start"], 0)} – {fmt(s["end"], 0)}', '']
    if s.get('sting'): out += [f'*Chapter card ({fmt(s["sting"]["start"], 0)}): “{X.HEAD if X else "installing the future…"} {s["sting"]["pct"]}%” — {s["sting"]["line"]}*', '']
    for bid in s['beats']: out += [f'**[{fmt(B[bid]["start"])}]** {B[bid]["text"]}', '']
open(f'{DOCS}/SCRIPT.md', 'w').write('\n'.join(out))

# ── SHOT_LIST.md ──
out = ['# Shot list — every scene of the film', '', f'{len(cues)} shots · {fmt(TL["total"], 0)} · 1920×1080, 30 fps. Times are m:ss.s. “Narration” is exactly what is spoken while the shot is on screen.', '']
last = None
for c in cues:
    s = sec_of(c['start'])
    if s['id'] != last: last = s['id']; out += [f'## Section {s["id"]} · {s["title"]}  ({fmt(s["start"], 0)} – {fmt(s["end"], 0)})', '']
    d = c.get('doc') or {}; names = {}
    for q in c.get('sfx') or []:
        if not q[1].startswith('music_'): names[q[1]] = names.get(q[1], 0) + 1
    stops = sum(1 for q in c.get('sfx') or [] if q[1] == 'music_stop')
    out += [f'### {c["id"]} · {fmt(c["start"])} – {fmt(c["end"])}  ({c["end"] - c["start"]:.1f} s)', '']
    n = said(c['start'], c['end']); out += [f'- **Narration:** “{n}”' if n else '- **Narration:** *(no narration — the picture plays)*']
    for k, lab in [('visual', 'Visual'), ('acting', 'Character movement & expressions'), ('camera', 'Camera'), ('env', 'Environment')]: out += [f'- **{lab}:** {d.get(k, "—")}']
    sfx = ', '.join(k + (f' ×{v}' if v > 1 else '') for k, v in names.items())
    out += [f'- **Sound & music:** {d.get("audio", "—")} *(music: {MOOD.get(mood_at(c["start"] + min(0.6, (c["end"] - c["start"]) / 2)), "underscore")}{"; the music cuts out for the punchline" if stops else ""}{"; effects: " + sfx.replace("_", " ") if sfx else ""})*',
            f'- **Transition:** {d.get("transition", "—")}', '']
open(f'{DOCS}/SHOT_LIST.md', 'w').write('\n'.join(out))

# ── YOUTUBE.md ──
if X:
    open(f'{DOCS}/YOUTUBE.md', 'w').write(X.youtube(SECS, fmt)); open(f'{DOCS}/SOURCES.md', 'w').write(X.SOURCES)
    print('docs written:', len(cues), 'shots ->', FC.DOCS); raise SystemExit
CH = {1: 'Imagine waking up tomorrow…', 2: 'How it begins: one tiny button', 3: 'The first big changes', 4: 'When AI becomes too powerful', 5: 'Humans in the new world', 6: 'The world, 10 years later', 7: 'The biggest question', 8: 'The twist'}
chap = '\n'.join(f'{fmt(0 if s["id"] == 1 else s["start"], 0)} {CH[s["id"]]}' for s in SECS)
open(f'{ROOT}/docs/YOUTUBE.md', 'w').write(f'''# YouTube publishing kit

**Title:** What Happens When AI Takes Over the World?

**Alternative titles (A/B test):** The Day AI Politely Took Over the World · What If AI Ran Everything? (It’s Not What You Think)

**Description**
One morning your alarm doesn’t go off, your coffee is already made, your emails are answered… and your fridge has put you on a diet. Nobody attacked. Nobody even asked. So what actually happens when AI takes over the world — not the movie version with the red-eyed robots, but the realistic one, where the takeover is polite, convenient, and comes with free shipping?

This video is a thought experiment, not a prediction. The story is made up; the “reality check” moments tell you what today’s AI can and can’t really do.

Chapters
{chap}

Narrated story and animation are original. No real company, product or person is depicted.

#AI #ArtificialIntelligence #Future #WhatIf #Explained

**Tags:** what happens when ai takes over, ai takes over the world, future of ai, artificial intelligence explained, what if, ai and jobs, superintelligence, animated explainer, thought experiment, technology future

**Thumbnails (ready to upload, 1280×720):** `output/thumbnail.jpg` — Mango, huge and sweating, has just pressed a big glowing button labelled “let AI handle it?”; behind him a plaza full of smiling helper robots and one skyscraper-sized one; one word, “oops”, with a hand-drawn arrow to the button. `output/thumbnail_B.jpg` — same picture, the word “polite” pointing at the giant robot (use both in YouTube’s Test & Compare). Style: one big expressive character with ink outlines and a rim light, a story happening behind him, one lowercase word, one thin arrow. Rebuild: `node src/render/png.cjs src/shots/thumb.js build/thumb2 "bg@1,fgK@1,fgW@1" && python3 script/make_thumb.py`.

**Pinned comment:** Be honest: which button would you have pressed? 👀  (Everything in this video is hypothetical — the reality checks are the real part.)

**End screen:** the last 7 seconds are an end card with an “up next: chosen for you” tile — place the suggested-video element on that tile.
''')
print('docs written:', len(cues), 'shots')
