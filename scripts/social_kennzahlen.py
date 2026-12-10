#!/usr/bin/env python3
"""Kennzahlen für den EDEKA Social-Plan, aus den Daten des EDEKA-Dashboards.

Aufruf:
  python3 kennzahlen.py --repo /tmp/edeka-dash [--konto edeka.berlin] [--tage 90]
                        [--referenz alle|regional|<handle,handle>] [--seit YYYY-MM-DD]
                        [--export meta_export.csv]

Ausgabe (JSON auf stdout):
  konto:    Median, Ausreißer (>= 2x), Schwache (<= 0.5x), je Format, je Thema,
            je Wochentag und Tageszeit (Europe/Berlin), Caption-Muster, Format-Mix
  referenz: je Referenzkonto der eigene Median und die Beiträge >= 2x davon (nur mit --referenz)

Messgröße: Likes + Kommentare. Versteckte Likes zählen als unbekannt, nicht als 0.
Bei Gewinnspielen werden nur Likes gewertet (Kommentare sind dort aufgebläht).
Mit --export wird stattdessen ein Meta-Business-Suite-Export gewertet (Saves + Shares, sonst Reichweite).
"""
import argparse, csv, glob, json, os, re, statistics, sys
from datetime import datetime, timedelta, timezone
try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo('Europe/Berlin')
except Exception:  # pragma: no cover
    TZ = timezone(timedelta(hours=1))

WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
APP_RE = re.compile(r'\bapp\b', re.I)
LINK_RE = re.compile(r'link in (der )?bio|link im profil', re.I)
GEWINN_RE = re.compile(r'gewinn|verlos|kommentier', re.I)
EMOJI_RE = re.compile('[\U0001F300-\U0001FAFF☀-➿]')


_CACHE = {}


def lade(repo, name, leer):
    k = (repo, name)
    if k in _CACHE:
        return _CACHE[k]
    _CACHE[k] = _lade(repo, name, leer)
    return _CACHE[k]


def historie(repo):
    k = (repo, '__historie__')
    if k not in _CACHE:
        alle = []
        for f in sorted(glob.glob(os.path.join(repo, 'data', 'history', '*.json'))):
            try:
                alle.extend(json.load(open(f, encoding='utf-8')).get('neu', []))
            except Exception:
                pass
        _CACHE[k] = alle
    return _CACHE[k]


def _lade(repo, name, leer):
    p = os.path.join(repo, 'data', name)
    if not os.path.exists(p):
        return leer
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def tageszeit(h):
    if h < 11:
        return 'morgens (vor 11)'
    if h < 14:
        return 'mittags (11-14)'
    if h < 17:
        return 'nachmittags (14-17)'
    if h < 21:
        return 'abends (17-21)'
    return 'spät (ab 21)'


def wert(p):
    """Interaktionen eines Beitrags oder None, wenn unbekannt."""
    likes = p.get('likes') if p.get('likes_ok', True) else None
    if isinstance(likes, (int, float)) and likes < 0:
        likes = None
    kom = p.get('kommentare') or 0
    if p.get('gewinnspiel'):
        return likes
    if likes is None:
        return None
    return likes + kom


def median(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def caption_merkmale(c):
    c = c or ''
    erste = c.strip().split('\n')[0]
    m = []
    if erste.endswith('?') or '?' in erste[:120]:
        m.append('Einstieg mit Frage')
    if re.match(r'^\s*(\d+|top\s*\d+)', erste, re.I):
        m.append('Einstieg mit Zahl/Liste')
    if erste.lower().startswith('pov'):
        m.append('POV-Einstieg')
    n = len(c)
    m.append('kurz (<125 Zeichen)' if n < 125 else 'lang (>500 Zeichen)' if n > 500 else 'mittel')
    if APP_RE.search(c):
        m.append('nennt die App')
    if LINK_RE.search(c):
        m.append('Link in Bio')
    if GEWINN_RE.search(c):
        m.append('Gewinnspiel/Kommentar-Aufruf')
    e = len(EMOJI_RE.findall(c))
    m.append('ohne Emoji' if e == 0 else '1-3 Emoji' if e <= 3 else '4+ Emoji')
    h = c.count('#')
    m.append('ohne Hashtags' if h == 0 else '1-5 Hashtags' if h <= 5 else '6+ Hashtags')
    return m


def gruppiere(posts, schluessel, med, min_n):
    g = {}
    for p in posts:
        for k in schluessel(p):
            g.setdefault(k, []).append(p['wert'])
    aus = []
    for k, ws in g.items():
        ws = [w for w in ws if w is not None]
        if not ws:
            continue
        mm = statistics.median(ws)
        aus.append({'gruppe': k, 'beitraege': len(ws), 'median': mm,
                    'multiple': round(mm / med, 2) if med else None,
                    'belastbar': len(ws) >= min_n})
    return sorted(aus, key=lambda x: -(x['multiple'] or 0))


def konto_posts(repo, handle, seit):
    clean = [p for p in lade(repo, 'posts_clean.json', []) if p.get('profil') == handle]
    roh = {}
    for blk in lade(repo, 'posts_raw.json', []):
        if blk.get('handle') == handle:
            for p in blk.get('posts', []):
                roh[p.get('code')] = p
    feed = {p['code']: p for p in lade(repo, 'feed_edeka_berlin.json', {}).get('posts', [])} if handle == 'edeka.berlin' else {}
    posts = {}
    for p in clean:
        url = p['id']
        code = url.rstrip('/').split('/')[-1]
        cap = (roh.get(code) or {}).get('caption', '')
        posts[url] = {'url': url, 'code': code, 'datum': p.get('datum'), 'format': p.get('format'),
                      'thema': p.get('thema') or 'Sonstiges', 'likes': p.get('likes'),
                      'kommentare': p.get('kommentare'), 'likes_ok': p.get('likes_ok', True),
                      'caption': cap, 'quelle': 'aktuell'}
    for code, p in feed.items():
        url = p['url']
        if url not in posts:
            posts[url] = {'url': url, 'code': code, 'datum': p.get('ts'), 'format': p.get('kind'),
                          'thema': 'Sonstiges', 'likes': p.get('likes'), 'kommentare': p.get('kommentare'),
                          'likes_ok': True, 'caption': (roh.get(code) or {}).get('caption', ''), 'quelle': 'feed'}
    # Ältere Beiträge aus den Tagesständen: Zahlen vom Tag der Erfassung (oft noch jung), ohne Uhrzeit und Format
    for e in historie(repo):
        if len(e) >= 5 and e[1] == handle and e[0] not in posts:
            posts[e[0]] = {'url': e[0], 'code': e[0].rstrip('/').split('/')[-1], 'datum': e[4],
                           'format': None, 'thema': (e[5] if len(e) > 5 and e[5] else 'Sonstiges'),
                           'likes': e[2], 'kommentare': e[3], 'likes_ok': True, 'caption': '',
                           'quelle': 'historie (Zahlen bei Erfassung)'}
    aus = []
    for p in posts.values():
        if seit and (p['datum'] or '')[:10] < seit:
            continue
        p['gewinnspiel'] = p['thema'] == 'Gewinnspiel' or bool(GEWINN_RE.search(p['caption'] or ''))
        p['wert'] = wert(p)
        aus.append(p)
    return aus


def export_posts(pfad):
    """Meta-Business-Suite-Export (CSV). Spalten per Name, nicht per Position."""
    rows = list(csv.DictReader(open(pfad, encoding='utf-8-sig')))
    def spalte(r, *namen):
        for k in r:
            kl = k.lower()
            if any(n in kl for n in namen):
                return r[k]
        return None
    aus = []
    for r in rows:
        def zahl(*n):
            v = spalte(r, *n)
            try:
                return float(str(v).replace('.', '').replace(',', '.'))
            except Exception:
                return None
        saves, shares, reach = zahl('saves', 'gespeichert'), zahl('shares', 'geteilt'), zahl('reach', 'reichweite')
        w = (saves or 0) + (shares or 0) if (saves is not None or shares is not None) else reach
        aus.append({'url': spalte(r, 'permalink'), 'datum': spalte(r, 'publish', 'veröffentlich'),
                    'format': spalte(r, 'post type', 'beitragstyp'), 'thema': 'Sonstiges',
                    'caption': spalte(r, 'description', 'beschreibung') or '', 'wert': w,
                    'quelle': 'meta-export'})
    return aus


def auswerten(posts, basis):
    werte = [p['wert'] for p in posts if p['wert'] is not None]
    med = statistics.median(werte) if werte else None
    for p in posts:
        p['multiple'] = round(p['wert'] / med, 2) if (med and p['wert'] is not None) else None
    mit_zeit = []
    for p in posts:
        d = p.get('datum') or ''
        if 'T' in d:
            try:
                t = datetime.fromisoformat(d.replace('Z', '+00:00')).astimezone(TZ)
                p['_wt'], p['_tz'] = WOCHENTAGE[t.weekday()], tageszeit(t.hour)
                mit_zeit.append(p)
            except Exception:
                pass
    stunden = {p['_tz'] for p in mit_zeit}
    fmt90 = {}
    for p in posts:
        if p.get('format'):
            fmt90[p['format']] = fmt90.get(p['format'], 0) + 1
    n_fmt = sum(fmt90.values()) or 1
    kurz = lambda p: {k: p.get(k) for k in ('url', 'datum', 'format', 'thema', 'wert', 'multiple', 'quelle')} | {
        'caption_anfang': (p.get('caption') or '').strip().split('\n')[0][:120],
        'pruefen': ('extrem (>= 10x): prüfen, ob beworben oder Gewinnspiel, bevor daraus ein Format wird'
                    if (p.get('multiple') or 0) >= 10 else None)}
    return {
        'basis': basis,
        'beitraege': len(posts), 'mit_wert': len(werte),
        'fruehes_signal': len(werte) < 20,
        'median': med,
        'ausreisser': [kurz(p) for p in sorted(posts, key=lambda p: -(p['multiple'] or 0)) if (p['multiple'] or 0) >= 2.0],
        'schwach': [kurz(p) for p in posts if p['multiple'] is not None and p['multiple'] <= 0.5],
        'je_format': gruppiere([p for p in posts if p.get('format')], lambda p: [p['format']], med, 2),
        'je_thema': gruppiere(posts, lambda p: [p['thema']], med, 2),
        'je_wochentag': gruppiere(mit_zeit, lambda p: [p['_wt']], med, 5),
        'je_tageszeit': gruppiere(mit_zeit, lambda p: [p['_tz']], med, 5),
        'immer_gleiche_tageszeit': len(stunden) == 1,
        'caption_muster': [g for g in gruppiere([p for p in posts if p.get('caption')],
                                                lambda p: caption_merkmale(p['caption']), med, 5)],
        'format_mix': {k: round(v / n_fmt, 2) for k, v in fmt90.items()} | {'beitraege': sum(fmt90.values())},
    }


def referenz(repo, auswahl, seit):
    konten = list(csv.DictReader(open(os.path.join(repo, 'data', 'accounts.csv'), encoding='utf-8')))
    if auswahl == 'alle':
        handles = [k['handle'] for k in konten if k['handle'] != 'edeka.berlin']
    elif auswahl == 'regional':
        handles = [k['handle'] for k in konten if 'regional' in (k.get('tipo') or '') and k['handle'] != 'edeka.berlin']
    else:
        handles = [h.strip() for h in auswahl.split(',') if h.strip()]
    aus = []
    for h in handles:
        ps = konto_posts(repo, h, seit)
        ws = [p['wert'] for p in ps if p['wert'] is not None]
        if len(ws) < 4:
            continue
        med = statistics.median(ws)
        if not med:
            continue
        treffer = [{'url': p['url'], 'datum': p['datum'], 'format': p['format'], 'thema': p['thema'],
                    'multiple': round(p['wert'] / med, 2), 'gewinnspiel': p['gewinnspiel'],
                    'caption_anfang': (p.get('caption') or '').strip().split('\n')[0][:120]}
                   for p in ps if p['wert'] is not None and p['wert'] / med >= 2.0]
        if treffer:
            aus.append({'handle': h, 'median': med, 'beitraege': len(ws),
                        'ausreisser': sorted(treffer, key=lambda x: -x['multiple'])})
    return sorted(aus, key=lambda x: -max(t['multiple'] for t in x['ausreisser']))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', required=True)
    ap.add_argument('--konto', default='edeka.berlin')
    ap.add_argument('--tage', type=int, default=90)
    ap.add_argument('--seit')
    ap.add_argument('--referenz')
    ap.add_argument('--export')
    a = ap.parse_args()
    seit = a.seit or (datetime.now(TZ) - timedelta(days=a.tage)).strftime('%Y-%m-%d')
    if a.export:
        posts, basis = export_posts(a.export), 'Meta-Export: Saves + Shares (sonst Reichweite)'
    else:
        posts, basis = konto_posts(a.repo, a.konto, seit), 'Likes + Kommentare (öffentlich); bei Gewinnspielen nur Likes'
    out = {'konto': a.konto, 'seit': seit, 'erstellt': datetime.now(TZ).isoformat(timespec='minutes'),
           'kennzahlen': auswerten(posts, basis)}
    if a.referenz:
        out['referenz'] = referenz(a.repo, a.referenz, seit)
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
    print()


if __name__ == '__main__':
    main()
