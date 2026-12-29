"""Gast-Idee anlegen oder löschen (Auftrag kommt von edeka-ideen.vercel.app/api/gast).

Aufruf: AUFTRAG='{"art": "neu", "id": "g-...", "th": "<hash>", ...}' python3 scripts/gast_speichern.py
Arten:
  neu  legt eine Idee in data/social/gast_ideen.json an (die ID darf es noch nicht geben)
  aendern  ändert nur die mitgeschickten Felder (titel, idee, kategorie, link, dateien); ein neuer Link holt das Video neu
  weg  löscht eine Idee, aber nur, wenn der Hash des Schlüssels zur Idee passt
Das Video zur Idee holt danach scripts/gast_video.py nach video/gast/; „weg“ löscht es mit.
Andere Dateien werden nie angefasst: Gäste können nichts von uns ändern oder löschen.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATEI = os.path.join(ROOT, 'data', 'social', 'gast_ideen.json')
ID = re.compile(r'^g-[a-z0-9]{8,24}$')
TH = re.compile(r'^[0-9a-f]{64}$')
DOK = re.compile(r'^https://res\.cloudinary\.com/dpznuk5uj/(image|raw|video)/upload/[\w/.-]*edeka/ideen-dokumente/[\w.-]+$')
MAX = 300


def fail(msg):
    print('Fehler: ' + msg)
    sys.exit(1)


def laden():
    if not os.path.exists(DATEI):
        return {'ideen': []}
    with open(DATEI, encoding='utf-8') as f:
        return json.load(f)


def speichern(d):
    with open(DATEI, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')


def videos_weg(i):
    for f in glob.glob(os.path.join(ROOT, 'video', 'gast', i + '.*')) + glob.glob(os.path.join(ROOT, 'video', 'gast', i + '-*')):
        os.remove(f)


def doks(L):
    return [{'name': str(x.get('name', ''))[:120] or 'Dokument', 'url': x['url'], 'seiten': int(x.get('seiten') or 0)}
            for x in (L or [])[:10] if isinstance(x, dict) and DOK.match(str(x.get('url', '')))]


def aendern(L, a):
    e = next((i for i in L if i['id'] == a['id']), None)
    if not e:
        fail('Idee nicht gefunden')
    if 'titel' in a and not str(a['titel']).strip():
        fail('Titel fehlt')
    if a.get('link') and not str(a['link']).startswith('https://'):
        fail('Link ungültig')
    for k in ('titel', 'idee', 'kategorie'):
        if k in a:
            e[k] = str(a[k])[:10000 if k == 'idee' else 1500]
    if 'dateien' in a:
        e['dateien'] = doks(a['dateien'])
        if not e['dateien']:
            del e['dateien']
    if 'link' in a and a['link'] != e.get('link', ''):
        e['link'] = str(a['link'])[:1500]
        for k in ('v', 'img', 'b', 'h', 'vst'):
            e.pop(k, None)
        videos_weg(e['id'])
        e['nr'] = int(e.get('nr') or 0) + 1  # neuer Dateiname, sonst zeigt der Browser noch das alte Video
        if e['link']:
            e['vst'] = 'laedt'
    if not (e.get('idee') or e.get('link') or e.get('dateien')):
        fail('Idee, Video oder Dokument fehlt')
    if 'kategorie' in a:  # ein in Works gesetztes Format ginge sonst vor
        import works
        if 'fo' in works.lade().get('works', {}).get(e['id'], {}):
            works.setze(e['id'], {'fo': ''})


def main():
    try:
        a = json.loads(os.environ.get('AUFTRAG', ''))
    except ValueError:
        fail('Auftrag ist kein JSON')
    if not ID.match(str(a.get('id', ''))) or (a.get('art') != 'aendern' and not TH.match(str(a.get('th', '')))):
        fail('ID oder Schlüssel ungültig')
    d = laden()
    L = d.setdefault('ideen', [])
    if a.get('art') == 'neu':
        if any(i['id'] == a['id'] and i['th'] == a['th'] for i in L):
            print('Idee ist schon gespeichert: ' + a['id'])
            return
        if any(i['id'] == a['id'] for i in L):
            fail('ID gibt es schon')
        if len(L) >= MAX:
            fail('Zu viele Ideen')
        e = {k: str(a.get(k, ''))[:10000 if k == 'idee' else 1500] for k in ('id', 'th', 'titel', 'idee', 'kategorie', 'link', 'von', 'datum')}
        if e['link'] and not e['link'].startswith('https://'):
            fail('Link ungültig')
        if e['link']:
            e['vst'] = 'laedt'
        D = doks(a.get('dateien'))
        if D:
            e['dateien'] = D
        L.insert(0, e)
        speichern(d)
        import codes
        codes.vergeben()
        if isinstance(a.get('w'), dict):  # direkt in Works angelegt
            import works
            works.setze(a['id'], a['w'])
        print('Idee angelegt: ' + e['id'])
    elif a.get('art') == 'aendern':
        aendern(L, a)
        speichern(d)
        print('Idee geändert: ' + a['id'])
    elif a.get('art') == 'weg':
        n = len(L)
        d['ideen'] = [i for i in L if not (i['id'] == a['id'] and i['th'] == a['th'])]
        if len(d['ideen']) == n:
            fail('Idee nicht gefunden oder Schlüssel passt nicht')
        videos_weg(a['id'])
        speichern(d)
        print('Idee gelöscht: ' + a['id'])
    else:
        fail('Unbekannte Art')


main()
