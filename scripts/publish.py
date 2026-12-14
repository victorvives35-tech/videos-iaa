#!/usr/bin/env python3
"""Ayudante de publicación: deja cada vídeo terminado listo para programarlo en YouTube.

La subida y la programación se hacen con la acción `upload_video` del conector de YouTube
(Windsor.ai), que descarga el vídeo desde una URL pública y admite `publish_at`.
Este script prepara todo lo demás:

  python3 scripts/publish.py slot              # siguiente hueco libre del calendario
  python3 scripts/publish.py prep X            # build/X/upload.mp4 (<= 95 MB, 1080x1920)
  python3 scripts/publish.py host X            # lo sube a un repo temporal de Hugging Face -> URL pública
  python3 scripts/publish.py book X SLOT ID    # apunta el vídeo de YouTube en publish/schedule.json
                                               # (vídeo largo: book X SLOT ID long; su hueco va aparte del calendario)
  python3 scripts/publish.py unhost X          # borra la copia de Hugging Face en cuanto YouTube la ha descargado

`host`/`unhost` necesitan `pip install huggingface_hub hf_xet` y el token de escritura de Hugging Face
guardado como secreto de red del entorno (huggingface.co): el proxy lo inyecta, aquí no se guarda ninguno.

Calendario (hora de Madrid): 13/12/2026 a las 18:00, 14/12/2026 a las 10:00 y 18:00 y, desde el 15/12/2026, cada día a las 10:00.
"""
import datetime as dt
import json
import os
import subprocess
import sys
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TZ = ZoneInfo('Europe/Madrid')
SCHEDULE = os.path.join(ROOT, 'publish', 'schedule.json')
MAX_BYTES = 95 * 1024 * 1024  # el conector admite 100 MB; dejamos margen


def slots():
    yield dt.datetime(2026, 12, 13, 18, 0, tzinfo=TZ)
    for h in (10, 18):
        yield dt.datetime(2026, 12, 14, h, 0, tzinfo=TZ)
    day = dt.date(2026, 12, 15)  # desde el 15/12/2026, un Short al día a las 10:00
    while True:
        yield dt.datetime(day.year, day.month, day.day, 10, 0, tzinfo=TZ)
        day += dt.timedelta(days=1)


def load():
    if os.path.exists(SCHEDULE):
        with open(SCHEDULE) as f:
            return json.load(f)
    return []


def save(rows):
    os.makedirs(os.path.dirname(SCHEDULE), exist_ok=True)
    rows.sort(key=lambda r: r['slot'])
    with open(SCHEDULE, 'w') as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)
        f.write('\n')


def next_slot():
    taken = {r['slot'] for r in load()}
    soon = dt.datetime.now(TZ) + dt.timedelta(hours=2)  # YouTube necesita una fecha futura
    for s in slots():
        iso = s.isoformat()
        if s > soon and iso not in taken:
            return iso


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw).stdout


def probe(path):
    out = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
               'stream=width,height,r_frame_rate:format=duration', '-of', 'json', path])
    j = json.loads(out)
    s = j['streams'][0]
    return s['width'], s['height'], s['r_frame_rate'], float(j['format']['duration'])


def prep(story):
    src = os.path.join(ROOT, 'output', f'{story}.mp4')
    dst = os.path.join(ROOT, 'build', story, 'upload.mp4')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    w, h, fps, dur = probe(src)
    assert (w, h) == (1080, 1920), f'resolución {w}x{h}'
    if os.path.getsize(src) <= MAX_BYTES:
        run(['cp', src, dst])
    else:
        # dos pasadas a la tasa justa para caber, con el audio intacto
        kbps = int(MAX_BYTES * 8 / dur / 1000) - 192 - 150
        log = os.path.join(os.path.dirname(dst), 'x264pass')
        base = ['ffmpeg', '-y', '-v', 'error', '-i', src, '-c:v', 'libx264', '-preset', 'slow',
                '-b:v', f'{kbps}k', '-pix_fmt', 'yuv420p', '-passlogfile', log]
        run(base + ['-pass', '1', '-an', '-f', 'mp4', '/dev/null'])
        run(base + ['-pass', '2', '-c:a', 'copy', '-movflags', '+faststart', dst])
    w2, h2, fps2, dur2 = probe(dst)
    assert (w2, h2) == (1080, 1920) and abs(dur2 - dur) < 0.2, 'la copia no cuadra con el original'
    print(json.dumps({'file': dst, 'mb': round(os.path.getsize(dst) / 2**20, 1), 'fps': fps2,
                      'seconds': round(dur2, 2)}))


HF_REPO = 'vyro-uploads'  # repo de datos público y temporal en la cuenta del token


def hf():
    os.environ.setdefault('HF_TOKEN', 'proxy-injected')  # el proxy pone el token real
    from huggingface_hub import HfApi
    api = HfApi()
    return api, f"{api.whoami()['name']}/{HF_REPO}"


def host(story):
    path = os.path.join(ROOT, 'build', story, 'upload.mp4')
    api, repo = hf()
    api.create_repo(repo, repo_type='dataset', private=False, exist_ok=True)
    api.upload_file(path_or_fileobj=path, path_in_repo=f'{story}.mp4', repo_id=repo, repo_type='dataset',
                    commit_message=f'Copia temporal de {story} para YouTube')
    url = f'https://huggingface.co/datasets/{repo}/resolve/main/{story}.mp4'
    print(json.dumps({'url': url, 'mb': round(os.path.getsize(path) / 2**20, 1)}))


def unhost(story):
    api, repo = hf()
    api.delete_file(f'{story}.mp4', repo_id=repo, repo_type='dataset', commit_message=f'Borra {story}')
    left = [f for f in api.list_repo_files(repo, repo_type='dataset') if f.endswith('.mp4')]
    if not left:  # sin vídeos pendientes: fuera el repo entero (y su historial)
        api.delete_repo(repo, repo_type='dataset')
    print(json.dumps({'deleted': f'{repo}/{story}.mp4', 'repo_deleted': not left}))


def book(story, slot, video_id, kind='short'):
    rows = [r for r in load() if r['story'] != story]
    assert slot not in {r['slot'] for r in rows}, f'el hueco {slot} ya está ocupado'
    url = f'https://youtube.com/watch?v={video_id}' if kind == 'long' else f'https://youtube.com/shorts/{video_id}'
    rows.append({'slot': slot, 'story': story, 'video_id': video_id, 'kind': kind, 'url': url})
    save(rows)
    print(json.dumps(rows[-1] if rows[-1]['story'] == story else [r for r in rows if r['story'] == story][0]))


if __name__ == '__main__':
    cmd, *a = sys.argv[1:] or ['slot']
    if cmd == 'slot':
        print(next_slot())
    elif cmd == 'prep':
        prep(*a)
    elif cmd == 'host':
        host(*a)
    elif cmd == 'unhost':
        unhost(*a)
    elif cmd == 'book':
        book(*a)
    else:
        sys.exit(__doc__)
