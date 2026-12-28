"""Ideen aus der Ideen-Werkstatt von selbst und wohldosiert als Vorschlag in den Redaktionsplan legen (Wunsch Gabriel, 28.12.2026).

Damit nicht alles auf einmal verbraucht wird: höchstens zwei je Woche, für die nächsten vier Wochen, jeden Tag nachgerückt.
  - Serien laufen wochenweise: jede Woche eine Folge, am gleichen Wochentag. Reihenfolge und Start stehen in
    data/social/auto_vorschlaege.json unter „reihe“ (thema, ab). Höchstens zwei Serien gleichzeitig; ist eine zu Ende, startet die nächste.
  - freie Plätze füllen Einzelvideos: eingereichte Videos von Gästen zuerst, dann nach „einzeln“
  - Saisonales nur in seinem Zeitfenster, nur an Tagen ohne Feed-Post, gleiche Serie nie näher als fünf Tage
  - alles bleibt Vorschlag (vor): der Kunde sieht nichts, bis das Team die Karte übernimmt
  - was das Team aus dem Plan löscht, kommt nicht wieder („gelegt“)
  - in „Ideen“ gelöscht: der noch nicht übernommene Vorschlag verschwindet mit; nach dem Wiederherstellen darf er wiederkommen
  - was in Works liegt, kommt zuerst; „nur intern“ und schon Gepostetes nie
  - Ergebnisse zählen mit: Formate, die auf Instagram gut liefen, zuerst; eine Serie mit mindestens zwei schwachen Posts pausiert
Bestehende Karten werden nie geändert. Läuft täglich (update.yml), bei neuen Formaten (codes.yml), Gast-Ideen (gast.yml) und beim Löschen (plan.yml).
"""
import json, os, re, statistics, sys
from datetime import date, datetime, timedelta, timezone

DATA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
SOC = os.path.join(DATA, 'social')
PLAN = os.path.join(DATA, 'redaktionsplan.json')
MERK = os.path.join(SOC, 'auto_vorschlaege.json')
FEED = ('reel', 'karussell', 'tiktok', 'aktion')
OHNE = ('butter', 'installationen-aktionen')  # Aktion vorbei bzw. braucht Partner und Vorlauf statt eines Post-Tags
SAISON = re.compile(r'weihnacht|advent|nikolaus|silvester|oster|\btest\b', re.I)
ABSTAND, JE_WOCHE, WOCHEN = 5, 2, 4


def lade(p, leer):
    if not os.path.exists(p):
        return leer
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def schreibe(p, d):
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')


def kurz(t, n=230):
    t = re.sub(r'\s+', ' ', t or '').strip()
    if len(t) <= n:
        return t
    s = t[:n]
    ende = s.rfind('. ')
    return s[:ende + 1] if ende > 80 else s[:s.rfind(' ')] + ' …'


def ideen(weg):
    """Alles aus „Ideen“, was ein Post werden kann."""
    out, hooks = [], set()
    for t in lade(os.path.join(SOC, 'format_themen.json'), {}).get('themen', []):
        for v in t.get('videos', []):
            ep = re.match(r'Ep\. (\d+)', v.get('hook') or '')
            if t['id'] in OHNE or t['id'] in weg or v['id'] in weg or v['hook'] in hooks:
                continue
            hooks.add(v['hook'])  # mehrere Fassungen desselben Videos zählen einmal
            serie = ep or t['id'] == 'gute-vorsaetze'
            out.append({'id': v['id'], 'ch': 'karussell' if v.get('img') and not v.get('v') else 'reel', 'thema': t['id'], 'serie': t['titel'], 'bo': t.get('bo'), 'zeit': t.get('zeit'),
                        'ti': t['titel'] + (' ' if ep else ': ') + v['hook'] if serie else v['hook'], 'de': kurz(v.get('idee')),
                        'stand': 'idee' if not (v.get('v') or v.get('img')) else 'entwurf' if not v.get('v') or 'Beispiel' in (v.get('ch') or '') else 'fertig'})
    for g in lade(os.path.join(SOC, 'gast_ideen.json'), {}).get('ideen', []):
        # Eingereichte Ideen erst, wenn ein Video da ist; Tests und Saisonales vergangener Feste nicht
        if g['id'] in weg or not g.get('v') or SAISON.search(g['titel'] + ' ' + (g.get('idee') or '')):
            continue
        out.append({'id': g['id'], 'ch': 'reel', 'thema': g['id'], 'serie': 'Idee von ' + (g.get('von') or 'Gast'), 'bo': None, 'zeit': None,
                    'ti': g['titel'], 'de': kurz(g.get('idee')), 'stand': 'fertig'})
    return out


def mal(p, normal):
    return ((p.get('likes') or 0) + (p.get('kommentare') or 0)) / normal if p and normal else None


def karte_post(e, E, posts):
    """Instagram-Post zu einer Karte: über den Link, sonst gleicher Tag, Format und Uhrzeit ± 2 Stunden, wenn eindeutig (wie im Dashboard)."""
    m = re.search(r'/(?:p|reel|reels)/([\w-]+)', e.get('ig') or '')
    if m:
        return posts.get(m[1])
    art = {'reel': ('reel',), 'karussell': ('carousel', 'photo')}
    if not e.get('d') or not e.get('t') or e['ch'] not in art or e.get('vor') or sum(1 for x in E if x.get('d') == e['d'] and x.get('ch') in ('reel', 'karussell', 'aktion')) != 1:
        return None
    from zoneinfo import ZoneInfo
    t = []
    for p in posts.values():
        z = datetime.fromisoformat(p['ts'].replace('Z', '+00:00')).astimezone(ZoneInfo('Europe/Berlin'))
        if z.date().isoformat() == e['d'] and p.get('kind') in art[e['ch']] and abs(z.hour * 60 + z.minute - int(e['t'][:2]) * 60 - int(e['t'][3:])) <= 120:
            t.append(p)
    return t[0] if len(t) == 1 else None


def format_werte(E):
    """Wie liefen die geposteten Videos je Format? {Format: {'n': Posts, 'mal': Median als Vielfaches eines normalen Posts}}"""
    posts = lade(os.path.join(SOC, 'ergebnisse.json'), {}).get('posts', {})
    normal = lade(os.path.join(SOC, 'analyse.json'), {}).get('normal')
    W = lade(os.path.join(SOC, 'works.json'), {}).get('works', {})
    themen = lade(os.path.join(SOC, 'format_themen.json'), {}).get('themen', [])
    titel = {v['id']: t['titel'] for t in themen for v in t.get('videos', [])}
    titel.update({g['id']: g.get('kategorie') for g in lade(os.path.join(SOC, 'gast_ideen.json'), {}).get('ideen', [])})
    titel.update({i: w['fo'] for i, w in W.items() if w.get('fo')})
    treffer = {}
    for e in E:
        if e.get('vid'):
            p = karte_post(e, E, posts)
            if p:
                treffer.setdefault(e['vid'], {})[p['url']] = p
    for i, w in W.items():
        m = re.search(r'/(?:p|reel|reels)/([\w-]+)', w.get('ig') or '')
        if m and m[1] in posts:
            treffer.setdefault(i, {})[posts[m[1]]['url']] = posts[m[1]]
    je = {}
    for i, P in treffer.items():
        if titel.get(i):
            je.setdefault(titel[i], []).extend(x for x in (mal(p, normal) for p in P.values()) if x is not None)
    return {t: {'n': len(l), 'mal': round(statistics.median(l), 2)} for t, l in je.items() if l}


def im_fenster(z, d):
    t = d[5:]
    return not z or (z[0] <= t <= z[1] if z[0] <= z[1] else t >= z[0] or t <= z[1])


def tage_dazwischen(a, b):
    return abs((date.fromisoformat(a) - date.fromisoformat(b)).days)


def lauf(heute):
    P = lade(PLAN, None)
    E = P['entries']
    M = lade(MERK, {})
    G = M.setdefault('gelegt', {})
    weg = lade(os.path.join(SOC, 'geloescht.json'), {}).get('weg', {})
    serie_weg = {v['id'] for t in lade(os.path.join(SOC, 'format_themen.json'), {}).get('themen', []) if t['id'] in weg for v in t.get('videos', [])}
    gaeste = {g['id'] for g in lade(os.path.join(SOC, 'gast_ideen.json'), {}).get('ideen', [])}
    tot = set(weg) | serie_weg | {i for i in G if i.startswith('g-') and i not in gaeste}
    raus = [e for e in E if e.get('auto') and e.get('vor') and e.get('vid') in tot]
    P['entries'] = E = [e for e in E if e not in raus]
    for i in [i for i in G if i in tot]:
        del G[i]  # nach dem Wiederherstellen wieder möglich

    W = lade(os.path.join(SOC, 'works.json'), {}).get('works', {})
    pool = [f for f in ideen(weg) if not (W.get(f['id'], {}).get('in') or W.get(f['id'], {}).get('d') or W.get(f['id'], {}).get('ar') or W.get(f['id'], {}).get('ig'))]
    werte = format_werte(E)
    lief = {f['thema']: werte.get(W.get(f['id'], {}).get('fo') or f['serie']) for f in pool}
    schwach = {t for t, w in lief.items() if w and w['n'] >= 2 and w['mal'] < .7}
    thema = {f['id']: f['thema'] for f in pool}
    texte = {x['vid']: x for x in lade(os.path.join(SOC, 'vorschlag_aktuell.json'), {}).get('entries', []) if x.get('vid')}  # Text aus dem Monatsvorschlag
    folge = M.get('folge', {})
    neu = []

    def karten(t):
        return [e for e in E if e.get('d') and e.get('vid') and thema.get(e['vid']) == t]

    def offen(t):
        """Folgen einer Serie, die noch nicht dran waren, in ihrer Reihenfolge."""
        benutzt = {e.get('vid') for e in E}
        o = folge.get(t, [])
        return sorted([f for f in pool if f['thema'] == t and f['id'] not in benutzt and f['id'] not in G], key=lambda f: o.index(f['id']) if f['id'] in o else len(o))

    def lege(f, d):
        w = texte.get(f['id']) or {}
        e = {'id': 'auto-' + f['id'][:34], 'd': d, 't': '11:00' if date.fromisoformat(d).weekday() > 4 else '17:00', 'ch': f['ch'], 'ti': f['ti'], 'de': f['de'],
             'src': 'Vorschlag aus Ideen · ' + f['serie'], 'st': 'z', 'o': d, 'bo': f['bo'] if f['bo'] in ('frequenz', 'app', 'frische', 'region') else w.get('bo'),
             'vor': True, 'auto': True, 'vid': f['id']}
        if w.get('caption') and '[klären' not in w['caption']:
            e['cap'] = w['caption']
        E.append(e)
        G[f['id']] = d
        neu.append(e)

    naechster = heute + timedelta(days=7 - heute.weekday())
    for n in range(WOCHEN):
        tage = [(naechster + timedelta(days=7 * n + i)).isoformat() for i in range(7)]
        voll = {e.get('d') for e in E if e.get('ch') in FEED} | set(P.get('holidays') or [])
        frei = [d for d in tage if d not in voll]
        gelegt = [d for d in G.values() if tage[0] <= d <= tage[6]]  # zählt auch, was das Team gelöscht oder verschoben hat

        def tag(f, wt=None):
            """Bester freier Tag: Serien am gewohnten Wochentag, sonst möglichst weit weg vom anderen Vorschlag der Woche."""
            k = [d for d in frei if im_fenster(f['zeit'], d) and all(tage_dazwischen(d, e['d']) >= ABSTAND for e in karten(f['thema']))]
            if wt is not None:
                k.sort(key=lambda d: (abs(date.fromisoformat(d).weekday() - wt), d))
            elif gelegt:
                k.sort(key=lambda d: (-min(tage_dazwischen(d, x) for x in gelegt), d))
            return k[0] if k else None

        def dran(f, wt=None):
            d = tag(f, wt) if len(gelegt) < JE_WOCHE else None
            if d:
                lege(f, d)
                gelegt.append(d)
                frei.remove(d)
            return bool(d)

        reihe = M.get('reihe', [])
        for r in reihe:  # laufende Serien
            alt = [e for e in karten(r['thema']) if e['d'] < tage[0]]
            if alt and r['thema'] not in schwach and offen(r['thema']) and not any(tage[0] <= e['d'] <= tage[6] for e in karten(r['thema'])):
                dran(offen(r['thema'])[0], date.fromisoformat(max(e['d'] for e in alt)).weekday())
        for r in reihe:  # die nächste Serie startet, wenn sie an der Reihe ist
            if len(gelegt) >= JE_WOCHE:
                break
            if karten(r['thema']) or r['thema'] in schwach or not offen(r['thema']):
                continue
            if r.get('ab', '') > tage[6]:
                break
            dran(offen(r['thema'])[0])
        serien, einzeln = {r['thema'] for r in reihe}, M.get('einzeln', [])
        rest = [f for t in dict.fromkeys(f['thema'] for f in pool if f['thema'] not in serien and f['thema'] not in schwach) for f in offen(t)[:1] if f['stand'] == 'fertig']
        rest.sort(key=lambda f: (0 if W.get(f['id'], {}).get('an') else 1, 0 if f['id'].startswith('g-') else 1, -((lief.get(f['thema']) or {}).get('mal') or 1), einzeln.index(f['thema']) if f['thema'] in einzeln else 99))
        for f in rest:
            if len(gelegt) >= JE_WOCHE:
                break
            dran(f)
    if neu or raus:
        P['updated'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
        schreibe(PLAN, P)
    if neu or raus:
        schreibe(MERK, M)
    return neu, raus


if __name__ == '__main__':
    n, r = lauf(date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.now(timezone(timedelta(hours=1))).date())
    print('Neue Vorschläge aus Ideen: %d, entfernt: %d' % (len(n), len(r)))
    for e in n:
        print(' ', e['d'], e['ti'])
