"""Auftrag aus dem Dashboard (Redaktionsplan) ausführen: Plan oder Vorschaubild für alle speichern.

Aufruf: AUFTRAG='{"art": "plan", "plan": {...}}' python3 scripts/plan_speichern.py
Arten:
  plan      ersetzt entries, weekNotes, holidays, updated in data/redaktionsplan.json (Rest bleibt)
  bild      schreibt img/plan/<id>.jpg (base64-JPEG) und aktualisiert data/social/plan_bilder.json
  bild-weg  löscht img/plan/<id>.* und aktualisiert data/social/plan_bilder.json
  freigabe  setzt in data/social/freigaben.json den Status eines Videos (frei = nur intern, an = beim Kunden zur Freigabe,
            ok = freigegeben, aend = Änderung gewünscht mit Kommentar k)
  ordnung   schreibt die Reihenfolge der Formate („themen“) oder der Ideen in einem Format (Format-ID) nach data/social/reihenfolge.json
"""
import base64, gzip, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAN = os.path.join(ROOT, 'data', 'redaktionsplan.json')
IMG = os.path.join(ROOT, 'img', 'plan')
KARTE = re.compile(r'^[\w-]{1,40}$')
EXT = ('.jpg', '.jpeg', '.png', '.webp')
FREI = os.path.join(ROOT, 'data', 'social', 'freigaben.json')


ORD = os.path.join(ROOT, 'data', 'social', 'reihenfolge.json')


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


def ordnung(listen):
    if not isinstance(listen, dict) or not listen or len(listen) > 100:
        fail('Reihenfolge ungültig')
    for k, l in listen.items():
        if not KARTE.match(k) or not isinstance(l, list) or len(l) > 300 or not all(isinstance(i, str) and KARTE.match(i) for i in l):
            fail('Reihenfolge ungültig: %r' % k)
    import datetime
    d = {'listen': {}}
    if os.path.exists(ORD):
        with open(ORD, encoding='utf-8') as f:
            d = json.load(f)
    d.setdefault('listen', {}).update(listen)
    d['stand'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    with open(ORD, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print('Reihenfolge gespeichert: ' + ', '.join(listen))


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
    elif art == 'ordnung':
        ordnung(a.get('listen'))
    else:
        fail('Unbekannte Art')
