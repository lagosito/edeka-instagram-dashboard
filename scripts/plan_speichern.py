"""Auftrag aus dem Dashboard (Redaktionsplan) ausführen: Plan oder Vorschaubild für alle speichern.

Aufruf: AUFTRAG='{"art": "plan", "plan": {...}}' python3 scripts/plan_speichern.py
Arten:
  plan      ersetzt entries, weekNotes, holidays, updated in data/redaktionsplan.json (Rest bleibt)
  bild      schreibt img/plan/<id>.jpg (base64-JPEG) und aktualisiert data/social/plan_bilder.json
  bild-weg  löscht img/plan/<id>.* und aktualisiert data/social/plan_bilder.json
  freigabe  setzt in data/social/freigaben.json den Status eines Videos (frei = nur intern, an = beim Kunden zur Freigabe,
            ok = freigegeben, aend = Änderung gewünscht mit Kommentar k)
  works     Angaben zu einer Arbeit im Tab Works (data/social/works.json, scripts/works.py)
  herz      Favorit an einer Idee oder einem Format (data/social/favoriten.json; k = Kunde, t = Team)
  reihe     Reihenfolge der Formate in den Ideen (data/social/reihenfolge.json)
  text      ändert Titel und Text einer eigenen Idee in data/social/format_themen.json
  weg       blendet ein Video, eine Idee oder ein Format für alle aus bzw. wieder ein (data/social/geloescht.json); die Dateien bleiben
"""
import base64, gzip, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAN = os.path.join(ROOT, 'data', 'redaktionsplan.json')
IMG = os.path.join(ROOT, 'img', 'plan')
KARTE = re.compile(r'^[\w-]{1,40}$')
EXT = ('.jpg', '.jpeg', '.png', '.webp')
FREI = os.path.join(ROOT, 'data', 'social', 'freigaben.json')


GEL = os.path.join(ROOT, 'data', 'social', 'geloescht.json')


def fail(msg):
    print('Fehler: ' + msg)
    sys.exit(1)


def plan(p, base=''):
    if not isinstance(p, dict) or not isinstance(p.get('entries'), list) or len(p['entries']) > 500:
        fail('Plan ungültig')
    for e in p['entries']:
        if not isinstance(e, dict) or not KARTE.match(str(e.get('id', ''))) or (e.get('d') is not None and not re.match(r'^\d{4}-\d{2}-\d{2}$', str(e['d']))):
            fail('Karte ungültig: %r' % (e.get('id') if isinstance(e, dict) else e))
    with open(PLAN, encoding='utf-8') as f:
        d = json.load(f)
    # Zwischendurch hat jemand anders gespeichert: nichts überschreiben. Das Dashboard merkt es,
    # führt beide Stände zusammen und schickt den Auftrag neu.
    if base != '' and base != d.get('updated'):
        print('Nicht gespeichert: beruht auf Stand %s, aktuell ist %s' % (base, d.get('updated')))
        return
    for k in ('entries', 'weekNotes', 'holidays', 'updated'):
        if k in p:
            d[k] = p[k]
    with open(PLAN, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Plan gespeichert: %d Karten, Stand %s' % (len(d['entries']), d.get('updated')))


def weg(i):
    if os.path.isdir(IMG):
        for fn in os.listdir(IMG):
            stem, ext = os.path.splitext(fn)
            if stem == i and ext.lower() in EXT:
                os.remove(os.path.join(IMG, fn))


def bilder_liste():
    sys.path.insert(0, os.path.join(ROOT, 'scripts'))
    import social_plan
    social_plan.plan_bilder()


def bild(i, b64):
    if not KARTE.match(i or ''):
        fail('Karten-ID ungültig')
    raw = base64.b64decode(b64, validate=True)
    if raw[:3] != b'\xff\xd8\xff' or len(raw) > 200000:
        fail('Kein gültiges JPEG')
    os.makedirs(IMG, exist_ok=True)
    weg(i)
    with open(os.path.join(IMG, i + '.jpg'), 'wb') as f:
        f.write(raw)
    bilder_liste()
    print('Bild gespeichert: img/plan/%s.jpg (%d Bytes)' % (i, len(raw)))


def freigabe(i, st, k=''):
    if not KARTE.match(i or ''):
        fail('Video-ID ungültig')
    if st not in ('ok', 'frei', 'an', 'aend'):
        fail('Status ungültig')
    import datetime
    d = {'freigaben': {}}
    if os.path.exists(FREI):
        with open(FREI, encoding='utf-8') as f:
            d = json.load(f)
    d.setdefault('freigaben', {})[i] = {'st': st, 'zeit': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
    if st == 'aend':
        d['freigaben'][i]['k'] = str(k or '')[:1000]
    d['stand'] = d['freigaben'][i]['zeit']
    with open(FREI, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Freigabe gespeichert: %s = %s' % (i, st))


def ausblenden(i, ist_weg):
    if not KARTE.match(i or '') or not isinstance(ist_weg, bool):
        fail('Auftrag ungültig')
    import datetime
    d = {'weg': {}}
    if os.path.exists(GEL):
        with open(GEL, encoding='utf-8') as f:
            d = json.load(f)
    d.setdefault('weg', {})
    if ist_weg:
        d['weg'].setdefault(i, datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
    else:
        d['weg'].pop(i, None)
    with open(GEL, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('%s: %s' % ('Gelöscht' if ist_weg else 'Wiederhergestellt', i))


def herz(i, an, von):
    if not KARTE.match(i or '') or not isinstance(an, bool) or von not in ('k', 't'):
        fail('Favorit ungültig')
    import datetime
    f = os.path.join(ROOT, 'data', 'social', 'favoriten.json')
    d = {}
    if os.path.exists(f):
        with open(f, encoding='utf-8') as h:
            d = json.load(h)
    e = d.setdefault('fav', {}).setdefault(i, {})
    if an:
        e.setdefault(von, datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
    else:
        e.pop(von, None)
    if not e:
        del d['fav'][i]
    with open(f, 'w', encoding='utf-8') as h:
        json.dump(d, h, ensure_ascii=False, indent=1)
        h.write('\n')
    print('Favorit %s: %s (%s)' % ('gesetzt' if an else 'entfernt', i, von))


def reihe(ids):
    if not isinstance(ids, list) or not ids or len(ids) > 200 or not all(KARTE.match(str(i)) for i in ids):
        fail('Reihenfolge ungültig')
    with open(os.path.join(ROOT, 'data', 'social', 'reihenfolge.json'), 'w', encoding='utf-8') as h:
        json.dump({'formate': ids}, h, ensure_ascii=False, indent=1)
        h.write('\n')
    print('Reihenfolge gespeichert: %d Formate' % len(ids))


def text(a):
    f = os.path.join(ROOT, 'data', 'social', 'format_themen.json')
    with open(f, encoding='utf-8') as h:
        d = json.load(h)
    for t in d.get('themen', []):
        for art, kt, kx in (('videos', 'hook', 'idee'), ('karten', 'titel', 'text')):
            for v in t.get(art, []):
                if v.get('id') != a.get('id'):
                    continue
                for k, ziel, n in (('titel', kt, 120), ('text', kx, 10000)):
                    if str(a.get(k) or '').strip():
                        v[ziel] = str(a[k]).strip()[:n]
                with open(f, 'w', encoding='utf-8') as h:
                    json.dump(d, h, ensure_ascii=False, indent=2)
                    h.write('\n')
                print('Text geändert: ' + v['id'])
                return
    fail('Idee nicht gefunden')


if __name__ == '__main__':
    try:
        a = json.loads(os.environ.get('AUFTRAG') or '')
    except ValueError:
        fail('Auftrag ist kein JSON')
    art = a.get('art')
    if art == 'plan':
        p = json.loads(gzip.decompress(base64.b64decode(a['gz']))) if a.get('gz') else a.get('plan')
        plan(p, a.get('base', ''))
    elif art == 'bild':
        bild(a.get('id'), a.get('bild') or '')
    elif art == 'bild-weg':
        if not KARTE.match(a.get('id') or ''):
            fail('Karten-ID ungültig')
        weg(a['id'])
        bilder_liste()
        print('Bild entfernt: ' + a['id'])
    elif art == 'freigabe':
        freigabe(a.get('id'), a.get('st'), a.get('k'))
    elif art == 'reihe':
        reihe(a.get('ids'))
    elif art == 'herz':
        herz(a.get('id'), a.get('an'), a.get('von'))
    elif art in ('weg', 'text'):
        text(a) if art == 'text' else ausblenden(a.get('id'), a.get('weg'))
        try:  # Vorschlag im Plan verschwindet mit bzw. rückt nach; das Löschen selbst gilt in jedem Fall
            sys.path.insert(0, os.path.join(ROOT, 'scripts'))
            import datetime, vorschlaege
            vorschlaege.lauf(datetime.date.today())
        except Exception as e:
            print('Vorschläge nicht nachgezogen: %r' % e)
    elif art == 'works':
        sys.path.insert(0, os.path.join(ROOT, 'scripts'))
        import works
        try:
            works.setze(a.get('id'), a.get('w'))
        except ValueError as e:
            fail(str(e))
        print('Works gespeichert: %s' % a['id'])
    else:
        fail('Unbekannte Art')
