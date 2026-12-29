"""Video zu einer eingereichten Idee holen, damit es im Dashboard aussieht wie unsere eigenen.

  python3 scripts/gast_video.py holen [id]      lädt den Link, wandelt um, legt das Ergebnis in $GAST_TMP ab
  python3 scripts/gast_video.py eintragen [id]  übernimmt es nach video/gast/ und data/social/gast_ideen.json
Ohne id: aus der Umgebungsvariable AUFTRAG. „alle“ = alle Ideen, die noch kein Video haben.
YouTube, Vimeo, Instagram und TikTok werden im Dashboard eingebettet und hier nicht geladen.
"""
import json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request

from poster import poster

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATEI = os.path.join(ROOT, 'data', 'social', 'gast_ideen.json')
ZIEL = os.path.join(ROOT, 'video', 'gast')
TMP = os.environ.get('GAST_TMP', '/tmp/gast')
MAX = 400 * 1024 * 1024
ID = re.compile(r'^g-[a-z0-9]{8,24}$')
EINBETTEN = re.compile(r'(^|\.)(youtube\.com|youtu\.be|vimeo\.com|instagram\.com|tiktok\.com)$')


def laden():
    with open(DATEI, encoding='utf-8') as f:
        return json.load(f)


def quelle(link):
    """Seite zum Teilen in eine Adresse umwandeln, die die Datei selbst liefert. None = geht nicht."""
    u = urllib.parse.urlparse(link)
    h = (u.hostname or '').lower()
    q = urllib.parse.parse_qs(u.query)
    if h in ('drive.google.com', 'docs.google.com'):
        m = re.search(r'/d/([\w-]{20,})', u.path)
        i = m.group(1) if m else (q.get('id') or [''])[0]
        return 'https://drive.usercontent.google.com/download?export=download&confirm=t&id=' + i if re.match(r'^[\w-]{20,}$', i) else None
    if h.endswith('dropbox.com'):
        q['dl'] = ['1']
        return urllib.parse.urlunparse(u._replace(query=urllib.parse.urlencode(q, doseq=True)))
    if h == 'res.cloudinary.com' or re.search(r'\.(mp4|mov|m4v|webm)$', u.path, re.I):
        return link
    return None


def holen(idee):
    i, link = idee['id'], idee['link']
    if EINBETTEN.search((urllib.parse.urlparse(link).hostname or '').lower()):
        return {'vst': 'einbetten'}
    src = quelle(link)
    if not src:
        return {'vst': 'link'}
    roh = os.path.join(TMP, i + '.roh')
    try:
        r = urllib.request.urlopen(urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60)
        typ = r.headers.get('Content-Type', '')
        if typ.startswith('text/'):
            return {'vst': 'privat'}
        n = 0
        with open(roh, 'wb') as f:
            while True:
                b = r.read(1 << 20)
                if not b:
                    break
                n += len(b)
                if n > MAX:
                    return {'vst': 'gross'}
                f.write(b)
    except Exception as e:
        print('Laden fehlgeschlagen: %s' % e)
        return {'vst': 'privat'}
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=format_name', '-of', 'json', roh], capture_output=True, text=True)
    d = json.loads(p.stdout or '{}')
    if not d.get('streams'):
        return {'vst': 'kein-video'}
    bild = bool(re.search(r'image2|_pipe', d.get('format', {}).get('format_name', '')))
    out = os.path.join(TMP, i + ('.jpg' if bild else '.mp4'))
    vf = "scale='min(1080,iw)':-2"
    cmd = ['ffmpeg', '-y', '-v', 'error', '-i', roh, '-map', '0:v:0']
    cmd += ['-frames:v', '1', '-vf', vf, '-q:v', '3', out] if bild else [
        '-map', '0:a:0?', '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-maxrate', '4M', '-bufsize', '8M',
        '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', out]
    if subprocess.run(cmd).returncode or not os.path.exists(out):
        return {'vst': 'kein-video'}
    if os.path.getsize(out) > 60 * 1024 * 1024:
        return {'vst': 'gross'}
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out], capture_output=True, text=True)
    b, h = [int(x) for x in p.stdout.strip().split(',')[:2]]
    return {'vst': 'da', 'art': 'img' if bild else 'v', 'datei': out, 'b': b, 'h': h}


def main():
    was, i = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else json.loads(os.environ.get('AUFTRAG') or '{}').get('id', '')
    if i != 'alle' and not ID.match(i):
        sys.exit('ID ungültig')
    d = laden()
    L = [x for x in d['ideen'] if x.get('link') and (x['id'] == i or (i == 'alle' and x.get('vst') != 'da'))]
    os.makedirs(TMP, exist_ok=True)
    for x in L:
        m = os.path.join(TMP, x['id'] + '.json')
        if was == 'holen':
            e = holen(x)
            with open(m, 'w') as f:
                json.dump(e, f)
            print(x['id'], e)
        elif os.path.exists(m):
            with open(m) as f:
                e = json.load(f)
            x['vst'] = e['vst']
            if e['vst'] == 'da':
                os.makedirs(ZIEL, exist_ok=True)
                fn = x['id'] + ('-%d' % x['nr'] if x.get('nr') else '') + os.path.splitext(e['datei'])[1]
                shutil.copy(e['datei'], os.path.join(ZIEL, fn))
                if e['art'] == 'v':
                    poster(os.path.join(ZIEL, fn))
                x[e['art']] = 'video/gast/' + fn
                x['b'], x['h'] = e['b'], e['h']
    if was == 'eintragen' and L:
        with open(DATEI, 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
            f.write('\n')


main()
