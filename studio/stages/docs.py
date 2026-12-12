"""Stage: human-readable script, storyboard and packaging sheets from episode.yaml."""


def run(ep):
    d, lines = ep.data, []
    lines += [f"# {d['title']}", "", f"*{ep.bible['channel']} — {d['id']}*", "", d["logline"], ""]
    board = [f"# Storyboard — {d['title']}", "",
             "| # | Scene | Camera | FX | Visual | Audio | Line |", "|---|---|---|---|---|---|---|"]
    scene = None
    for s in ep.shots:
        if s["scene"] != scene:
            scene = s["scene"]
            lines += [f"## {scene}  ({s['act']})", ""]
        for who, text, *_ in s["say"]:
            lines.append(text if who == ep.bible["narrator"] else f"**{who.upper()}:** \"{text}\"")
            lines.append("")
        vis = s.get("img") or (f"(reuses shot {s['reuse']})" if s.get("reuse") else f"[{s.get('card')} card]")
        typo = " / ".join(str(s[k]).replace("\n", " ⏎ ") for k in ("stamp", "rule", "text") if s.get(k))
        board.append(f"| {s['id']} | {s['scene']} | {s.get('cam', 'auto')} | {' '.join(map(str, s['fx']))} | "
                     f"{ep.expand(vis)}{' — TYPE: ' + typo if typo else ''} | "
                     f"{s['music']} · {s['ambience']} · {' '.join(map(str, s['sfx']))} | "
                     f"{' / '.join(l[1] for l in s['say'])} |")
    ep.p("scripts", "script.md").write_text("\n".join(lines))
    ep.p("storyboards", "storyboard.md").write_text("\n".join(board))
    ep.p("research", "notes.md").write_text(f"# Research & continuity — {d['title']}\n\n" +
                                            "\n".join(f"- {r}" for r in d.get("research", [])) + "\n")
    pk = d["packaging"]
    out = [f"# YouTube packaging — {d['id']}", "", "## Titles"]
    out += [f"{i}. {t}{'  ← RECOMMENDED' if i == pk['recommended_title'] else ''}" for i, t in enumerate(pk["titles"], 1)]
    out += ["", "## Thumbnail concepts"]
    out += [f"{i}. **{t['name']}** — text \"{t['text']}\" — {t['img']}{'  ← RECOMMENDED' if i == pk['recommended_thumbnail'] else ''}"
            for i, t in enumerate(pk["thumbnails"], 1)]
    out += ["", "## Description", pk["description"]]
    ep.p("thumbnails", "packaging.md").write_text("\n".join(out))
    print("[docs] script, storyboard, research notes, packaging sheet written")
