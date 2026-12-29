"""Gast-Idee anlegen oder löschen (Auftrag kommt von edeka-ideen.vercel.app/api/gast).

Aufruf: AUFTRAG='{"art": "neu", "id": "g-...", "th": "<hash>", ...}' python3 scripts/gast_speichern.py
Arten:
  neu  legt eine Idee in data/social/gast_ideen.json an (die ID darf es noch nicht geben)
  weg  löscht eine Idee, aber nur, wenn der Hash des Schlüssels zur Idee passt
Das Video zur Idee holt danach scripts/gast_video.py nach video/gast/; „weg“ löscht es mit.
Andere Dateien werden nie angefasst: Gäste können nichts von uns ändern oder löschen.
"""
import json, os, re, sys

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


def main():
    try:
        a = json.loads(os.environ.get('AUFTRAG', ''))
    except ValueError:
        fail('Auftrag ist kein JSON')
    if not ID.match(str(a.get('id', ''))) or not TH.match(str(a.get('th', ''))):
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
        D = [{'name': str(x.get('name', ''))[:120] or 'Dokument', 'url': x['url'], 'seiten': int(x.get('seiten') or 0)}
             for x in (a.get('dateien') or [])[:10] if isinstance(x, dict) and DOK.match(str(x.get('url', '')))]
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
    elif a.get('art') == 'weg':
        n = len(L)
        d['ideen'] = [i for i in L if not (i['id'] == a['id'] and i['th'] == a['th'])]
        if len(d['ideen']) == n:
            fail('Idee nicht gefunden oder Schlüssel passt nicht')
        for ext in ('.mp4', '.jpg', '.poster.jpg'):
            f = os.path.join(ROOT, 'video', 'gast', a['id'] + ext)
            if os.path.exists(f):
                os.remove(f)
        speichern(d)
        print('Idee gelöscht: ' + a['id'])
    else:
        fail('Unbekannte Art')


main()
