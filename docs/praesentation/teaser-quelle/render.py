"""Rendert stage.html Bild für Bild zu out/pNN.mp4 (eine Datei je Szene).

Aufruf:  render.py LOGO [SZENE ...]     LOGO = Pfad zum Vereinslogo (liegt in intern/, nicht im Repo)
         render.py LOGO --bild 20.5     ein einzelnes Bild nach out/bild-20.5.png
"""
import os
import subprocess
import sys
from multiprocessing import Pool

from playwright.sync_api import sync_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HIER, 'out')
FPS = 30
SCHNITTE = [0, 6, 9.6, 17.6, 26.4, 37.6, 46.6, 54.2, 61, 67]


def url(logo):
    return 'file://' + os.path.join(HIER, 'stage.html') + '?logo=file://' + os.path.abspath(logo)


def seite(p, logo):
    br = p.chromium.launch()
    pg = br.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(url(logo))
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(400)
    return br, pg


def szene(arg):
    logo, i, a, b = arg
    out = os.path.join(OUT, f'p{i:02d}.mp4')
    tmp = out.replace('.mp4', '.tmp.mp4')
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        br, pg = seite(p, logo)
        for f in range(round(a * FPS), round(b * FPS)):
            pg.evaluate(f'seek({f / FPS:.5f})')
            ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
        br.close()
    ff.stdin.close()
    rc = ff.wait()
    if rc == 0:
        os.replace(tmp, out)
    return i, rc


if __name__ == '__main__':
    logo, rest = sys.argv[1], sys.argv[2:]
    os.makedirs(OUT, exist_ok=True)
    if rest[:1] == ['--bild']:
        with sync_playwright() as p:
            br, pg = seite(p, logo)
            for t in rest[1:]:
                pg.evaluate(f'seek({float(t)})')
                pg.screenshot(path=os.path.join(OUT, f'bild-{t}.png'))
            br.close()
    else:
        teile = [(logo, i, SCHNITTE[i], SCHNITTE[i + 1]) for i in range(len(SCHNITTE) - 1) if not rest or str(i) in rest]
        with Pool(4) as pool:
            for r in pool.imap_unordered(szene, teile):
                print(r, flush=True)
