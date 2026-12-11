#!/usr/bin/env python3
"""Busca modelos descargables en Sketchfab (licencias que permiten uso comercial) y hace una hoja de miniaturas.
Uso: python3 scripts/buscar.py "consulta" [n]  -> build/busca/<consulta>.jpg"""
import json, subprocess, sys, os, urllib.parse
q = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 24
out = f"build/busca/{q.replace(' ', '_')}"; os.makedirs(out, exist_ok=True)
url = "https://api.sketchfab.com/v3/search?" + urllib.parse.urlencode({"type": "models", "downloadable": "true", "q": q, "count": n, "sort_by": "-likeCount"})
d = json.loads(subprocess.run(["curl", "-s", "-m", "40", url], capture_output=True, text=True).stdout)
ok = []
for m in d["results"]:
    lic = (m.get("license") or {}).get("label", "?")
    if "NonCommercial" in lic or "NoDerivatives" in lic or "Editorial" in lic: continue
    th = sorted(m["thumbnails"]["images"], key=lambda i: abs(i["width"] - 400))[0]["url"]
    i = len(ok); f = f"{out}/{i:02d}.jpg"
    subprocess.run(["curl", "-s", "-m", "30", "-o", f, th])
    ok.append(f)
    print(f"{i:02d} {m['uid']} | {m['name'][:42]:42s} | caras {m['faceCount']:>8} | anim {m['animationCount']} | ♥{m['likeCount']} | {lic} | {m['user']['username']}")
lab = []
for i, f in enumerate(ok): lab += ["-label", f"{i:02d}", f]
subprocess.run(["montage", *lab, "-tile", "6x", "-geometry", "300x220+3+3", "-background", "#111", "-fill", "white", "-pointsize", "20", out + ".jpg"])
print(out + ".jpg")
