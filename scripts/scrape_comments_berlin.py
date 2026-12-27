#!/usr/bin/env python3
"""Kommentare auf @edeka.berlin: worüber die Leute schreiben, wem wir geantwortet haben, was noch offen ist.

Laeuft montags (update.yml) oder von Hand (kommentare-berlin.yml) und schreibt data/comments_berlin.json.
- Alle Beitraege der letzten FENSTER Tage mit Kommentaren, nicht nur die staerksten.
- Antworten werden je Kommentar geholt, wenn der Beitrag mehr Kommentare zaehlt als sichtbare Hauptkommentare.
- Nutzernamen landen NIE im Ergebnis (Repo ist oeffentlich).
Bei Fehlern bleibt der alte Stand, das Skript endet mit 0.
"""
import concurrent.futures as cf
import datetime as dt
import json
import os
import re
import sys

import scrape_comments as sc

KONTO = 'edeka.berlin'
WIR = {'edeka.berlin', 'edeka'}      # Gemeinschaftsbeitraege: auch @edeka antwortet
FENSTER = 42
MAX_SEITEN = 6
ZIEL = os.path.join(sc.DATA, 'comments_berlin.json')

sc.THEMEN_CRITERIA = {
    'Witz & Spaß': 'Witz, Wortspiel, ironische oder alberne Reaktion',
    'Lob': 'Lob oder Begeisterung für Beitrag, Marke oder Markt',
    'Team & Personen': 'die Menschen im Beitrag, Mitarbeitende, Gäste',
    'Produkt & Geschmack': 'ein Lebensmittel oder Produkt aus dem Markt, sein Geschmack oder seine Qualität',
    'Rezept & Zubereitung': 'Rezept, Zutaten oder Zubereitung',
    'Preis & Angebote': 'Preise, Rabatte, Coupons, App',
    'Markt & Service': 'Märkte, Öffnungszeiten, Verfügbarkeit, Bestellung, Service',
    'Gewinnspiel': 'Teilnahme an einem Gewinnspiel oder einer Aktion',
    'KI im Beitrag': 'dass der Beitrag oder das Bild mit KI gemacht ist oder so wirkt',
    'Gaming & GTA VI': 'das Spiel GTA VI, Konsolen oder Gaming, ohne Bezug auf ein Gewinnspiel',
    'Anderes': 'nichts davon',
}
sc.THEMEN_SET = list(sc.THEMEN_CRITERIA)
SACHLICH = {'Produkt & Geschmack', 'Rezept & Zubereitung', 'Preis & Angebote', 'Markt & Service', 'Gewinnspiel', 'KI im Beitrag'}


def daten(j):
    return (j.get('output') or {}).get('data') or {}


def hole_posts():
    grenze = dt.datetime.now(dt.timezone.utc).timestamp() - FENSTER * 86400
    out, cursor = {}, None
    for _ in range(MAX_SEITEN):
        p = {'username': KONTO}
        if cursor:
            p['cursor'] = cursor
        d = daten(sc.call('anyapi.instagram.user.posts', p))
        rows = d.get('posts') or []
        for r in rows:
            if (r.get('createdUtc') or 0) >= grenze:
                out[r['shortcode']] = r
        cursor = d.get('nextCursor')
        frei = [r for r in rows if not r.get('isPinned')]
        if not cursor or not frei or min(r.get('createdUtc') or 0 for r in frei) < grenze:
            break
    return sorted(out.values(), key=lambda r: -r['createdUtc'])


def seiten(endpoint, payload, maximal=5):
    out, cursor = [], None
    for _ in range(maximal):
        d = daten(sc.call(endpoint, dict(payload, **({'cursor': cursor} if cursor else {}))))
        rows = d.get('comments') or []
        out += rows
        cursor = d.get('nextCursor')
        if not cursor or not rows:
            break
    return out


def sauber(t, n=220):
    t = re.sub(r'@[A-Za-z0-9._]+', '', t or '')
    t = re.sub(r'\s+', ' ', t).strip()
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + ' …'


def titel(p):
    zeilen = [z.strip() for z in (p.get('caption') or '').split('\n') if z.strip() and not z.strip().startswith('#')]
    return sauber(zeilen[0], 80) if zeilen else 'Beitrag ohne Text'


def kommentare(p):
    url = 'https://www.instagram.com/p/%s/' % p['shortcode']
    alle = seiten('anyapi.instagram.post.comments', {'url': url})
    fremd = [c for c in alle if c.get('author') not in WIR]
    # Antworten, die nicht im Faden, sondern als eigener Kommentar mit @Name stehen
    lose = ' '.join((c.get('text') or '') for c in alle if c.get('author') in WIR).lower()
    antworten = int(p.get('comments') or 0) > len(alle)
    out = []
    for c in fremd:
        wir = bool(c.get('author')) and re.search(r'@%s(?![\w.])' % re.escape(c['author'].lower()), lose) is not None
        if antworten and not wir:
            r = seiten('anyapi.instagram.comment_replies', {'url': url, 'commentId': c['id']}, 2)
            wir = any(a.get('author') in WIR for a in r)
        out.append({'text': (c.get('text') or '').strip(), 'likes': int(c.get('likes') or 0),
                    'beantwortet': wir, 'junk': sc.ist_junk(c.get('text'))})
    return out


def main():
    posts = hole_posts()
    if not posts:
        raise RuntimeError('keine Beitraege gefunden')
    mit = [p for p in posts if int(p.get('comments') or 0) > 0]
    with cf.ThreadPoolExecutor(max_workers=sc.WORKERS) as ex:
        listen = list(ex.map(kommentare, mit))

    alle, je_post = [], []
    for p, L in zip(mit, listen):
        kon = 'https://www.instagram.com/p/%s/' % p['shortcode']
        tag = dt.datetime.fromtimestamp(p['createdUtc'], dt.timezone.utc).strftime('%Y-%m-%d')
        text = [k for k in L if not k['junk']]
        for i in range(0, len(text), 12):
            block = text[i:i + 12]
            for k, u in zip(block, sc.jev_batch(block, 'Beitrag: ' + sauber(p.get('caption'), 250))):
                if u:
                    alle.append(dict(k, url=kon, titel=titel(p), datum=tag, **u))
        if L:
            je_post.append({'url': kon, 'titel': titel(p), 'datum': tag,
                            'n': len(L), 'beantwortet': sum(k['beantwortet'] for k in L)})
    n_text = sum(1 for L in listen for k in L if not k['junk'])
    if not alle or len(alle) < n_text * .8:
        raise RuntimeError('nur %d von %d Kommentaren bewertet' % (len(alle), n_text))

    n = len(alle)
    ton = {t: sum(a['ton'] == t for a in alle) for t in sc.TON_SET}
    themen = []
    for t in sc.THEMEN_SET:
        L = sorted((a for a in alle if a['thema'] == t), key=lambda a: (-a['likes'], -len(a['text'])))
        if L:
            themen.append({'thema': t, 'n': len(L), 'zitat': sauber(L[0]['text'], 130)})
    themen.sort(key=lambda t: (t['thema'] == 'Anderes', -t['n']))
    frage = lambda a: a['frage'] >= sc.FRAGE_SCHWELLE and (
        '?' in a['text'] or re.match(r'\W*(wann|wo|wie|was|wer|wem|welche\w*|warum|gibt|habt|kann|und wo)\b', a['text'], re.I))
    offen = [a for a in alle if not a['beantwortet'] and frage(a)]
    kritik = [a for a in alle if a['ton'] == 'negativ' and a['thema'] in SACHLICH and not (frage(a) and not a['beantwortet'])]
    kurz = lambda L: [{'text': sauber(a['text']), 'thema': a['thema'], 'url': a['url'], 'titel': a['titel'],
                       'datum': a['datum'], 'beantwortet': a['beantwortet']} for a in L]
    out = {
        'stand': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M'),
        'tage': FENSTER, 'n_beitraege': len(posts), 'n_mit': len(je_post),
        'n_kommentare': sum(len(L) for L in listen), 'n_text': n,
        'beantwortet': sum(a['beantwortet'] for a in alle),
        'ton': ton, 'themen': themen,
        'offen': kurz(offen), 'kritik': kurz(kritik),
        'posts': sorted(je_post, key=lambda p: -p['n']),
        'kosten_usd': round(sc.KOSTEN['treg'] + sc.KOSTEN['jev'], 5),
    }
    json.dump(out, open(ZIEL, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('KOMMENTARE BERLIN: %d Beitraege, %d Kommentare, %d bewertet, %d offen, %.4f $'
          % (len(posts), out['n_kommentare'], n, len(offen), out['kosten_usd']))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as e:
        print('FEHLER scrape_comments_berlin: %s, alter Stand bleibt' % e, file=sys.stderr)
        sys.exit(1 if os.environ.get('STRENG') else 0)
