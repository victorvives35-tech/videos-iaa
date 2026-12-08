#!/usr/bin/env python3
"""Poly Haven (CC0, free, no account) downloader for the three.js pipeline.

  python3 polyhaven.py search tex cobblestone      # list textures matching a word (name/tag/category)
  python3 polyhaven.py search hdri night            # list HDRIs
  python3 polyhaven.py tex clay_roof_tiles_02 [1k]  # -> assets/tex/<id>/{diff,nor,rough,ao}.jpg  (lib/assets.js pbr())
  python3 polyhaven.py hdri quattro_canti [1k|2k]   # -> assets/hdri/<id>.hdr                        (lib/assets.js hdri())
  python3 polyhaven.py sync                         # download every texture/HDRI the scenes in v/*/scene*.html use but are missing
                                                    # (assets/ is git-ignored: run this in a fresh container before rendering)

Models are deliberately not supported: they are photo-scans and the project builds everything by hand.
Every download is logged in assets/CREDITS.txt (CC0, attribution not required but kept).
"""
import glob, hashlib, json, os, re, sys, urllib.request

API = 'https://api.polyhaven.com'
UA = {'User-Agent': 'polyhaven-fetch/1.0'}
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
# Poly Haven map name -> file name expected by lib/assets.js pbr()
MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor', 'Rough': 'rough', 'AO': 'ao'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def fetch(entry, dest):
    data = get(entry['url'])
    if entry.get('md5') and hashlib.md5(data).hexdigest() != entry['md5']:
        sys.exit(f'md5 mismatch for {entry["url"]}')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, 'wb') as f:
        f.write(data)
    print(f'  {os.path.relpath(dest, ROOT)}  {len(data) / 1e6:.1f} MB')


def credit(kind, aid):
    line = f'Poly Haven {kind} {aid} | CC0 | https://polyhaven.com/a/{aid}\n'
    path = os.path.join(ROOT, 'CREDITS.txt')
    old = open(path).read() if os.path.exists(path) else ''
    if line not in old:
        with open(path, 'a') as f:
            f.write(line)


def search(kind, word):
    t = {'tex': 'textures', 'hdri': 'hdris'}[kind]
    d = json.loads(get(f'{API}/assets?t={t}'))
    w = word.lower()
    hits = [k for k, v in d.items() if w in k or any(w in x.lower() for x in v.get('tags', []) + v.get('categories', []))]
    for k in sorted(hits, key=lambda k: -d[k].get('download_count', 0))[:40]:
        print(f'{k:36s} {",".join(d[k].get("categories", []))[:70]}')


def tex(aid, res='1k'):
    files = json.loads(get(f'{API}/files/{aid}'))
    for src, name in MAPS.items():
        e = files.get(src, {}).get(res, {}).get('jpg') or files.get(src, {}).get(res, {}).get('png')
        if e:
            fetch(e, os.path.join(ROOT, 'tex', aid, name + '.jpg'))
        elif src != 'AO':
            sys.exit(f'{aid}: no {src} at {res}')
    credit('texture', aid)


def hdri(aid, res='1k'):
    files = json.loads(get(f'{API}/files/{aid}'))
    fetch(files['hdri'][res]['hdr'], os.path.join(ROOT, 'hdri', aid + '.hdr'))
    credit('hdri', aid)


def sync():
    here = os.path.dirname(os.path.abspath(__file__)); tex_ids, hdri_ids = set(), set()
    for f in glob.glob(os.path.join(here, 'v', '*', 'scene*.html')):
        src = open(f, encoding='utf8').read()
        tex_ids |= set(re.findall(r"\bpbr\(\s*'([a-z0-9_]+)'", src)) | set(re.findall(r"\bpbrDetail\([^,()]+(?:\([^)]*\))?[^,]*,\s*'([a-z0-9_]+)'", src))
        hdri_ids |= set(re.findall(r"\bhdri\(\s*ctx\s*,\s*'([a-z0-9_]+)'", src))
    for t in sorted(tex_ids):
        if not all(os.path.exists(os.path.join(ROOT, 'tex', t, n + '.jpg')) for n in ('diff', 'nor', 'rough')):
            print('tex', t); tex(t)
    for h in sorted(hdri_ids):
        if not os.path.exists(os.path.join(ROOT, 'hdri', h + '.hdr')):
            print('hdri', h); hdri(h, '2k')
    print(f'sync ok: {len(tex_ids)} texture sets, {len(hdri_ids)} HDRIs referenced')


if __name__ == '__main__':
    if sys.argv[1:] == ['sync']:
        sync(); sys.exit()
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cmd, arg, *rest = sys.argv[1:]
    if cmd == 'search':
        search(arg, rest[0] if rest else '')
    elif cmd == 'tex':
        tex(arg, *rest)
    elif cmd == 'hdri':
        hdri(arg, *rest)
    else:
        sys.exit(__doc__)
