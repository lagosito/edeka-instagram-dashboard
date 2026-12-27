"""Standbilder für die Videos im Dashboard: legt neben jedes video/format/*.mp4 und video/gast/*.mp4 ein NAME.poster.jpg.
  python3 scripts/poster.py          nur fehlende
  python3 scripts/poster.py alle     alle neu
  python3 scripts/poster.py DATEI.mp4 5.5   Bild bei Sekunde 5,5 (wenn das automatische mitten in einer Animation liegt)
Nach jedem neuen Video einmal ausführen, sonst ist die Kachel bis zum Laden leer."""
import glob, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def poster(mp4, sek=None):
    out = mp4[:-4] + '.poster.jpg'
    # „thumbnail“ nimmt aus den ersten 3 Sekunden das typischste Bild, also kein schwarzes erstes
    ein = ['-t', '3', '-i', mp4] if sek is None else ['-ss', str(sek), '-i', mp4]
    return subprocess.run(['ffmpeg', '-y', '-v', 'error'] + ein + ['-vf', ('thumbnail=90,' if sek is None else '') + "scale='min(540,iw)':-2",
                           '-frames:v', '1', '-q:v', '5', out]).returncode == 0


if __name__ == '__main__':
    if len(sys.argv) == 3:
        sys.exit(0 if poster(sys.argv[1], sys.argv[2]) else 1)
    for f in sorted(glob.glob(os.path.join(ROOT, 'video', 'format', '*.mp4')) + glob.glob(os.path.join(ROOT, 'video', 'gast', '*.mp4'))):
        if len(sys.argv) > 1 or not os.path.exists(f[:-4] + '.poster.jpg'):
            print(os.path.relpath(f, ROOT), 'ok' if poster(f) else 'FEHLER')
