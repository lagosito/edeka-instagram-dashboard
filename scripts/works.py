"""Tab Works: Angaben je Video oder Idee in data/social/works.json.

{"works": {"<id>": {"an": "<seit wann>" oder false, "fo": "<Format>", "in": true, "d": "YYYY-MM-DD", "ig": "https://www.instagram.com/…"}}}
  an  liegt in Works (Zeitstempel); false = ausdrücklich zurück in den Ideen
  fo  Format, überschreibt das ursprüngliche; auch eigene Namen wie „Ask Toni“
  in  nur intern, wird nicht gepostet und nie vorgeschlagen
  d   schon gepostet am (Archiv)
  ar  von Hand ins Archiv gelegt am, ohne Post (YYYY-MM-DD)
Geändert werden nur die mitgeschickten Felder, damit zwei Leute gleichzeitig arbeiten können.
"""
import json, os, re
from datetime import datetime, timezone

DATEI = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'social', 'works.json')


def lade():
    if not os.path.exists(DATEI):
        return {'works': {}}
    with open(DATEI, encoding='utf-8') as f:
        return json.load(f)


def setze(i, w):
    if not re.match(r'^[\w-]{1,40}$', i or '') or not isinstance(w, dict):
        raise ValueError('Works: Auftrag ungültig')
    d = lade()
    e = d.setdefault('works', {}).setdefault(i, {})
    for k in ('an', 'in', 'fo', 'd', 'ig'):
        if k not in w:
            continue
        v = w[k]
        if k == 'an':
            e['an'] = (e.get('an') or datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')) if v else False
        elif v:
            if k == 'd' and not re.match(r'^\d{4}-\d{2}-\d{2}$', str(v)):
                raise ValueError('Works: Datum ungültig')
            e[k] = True if k == 'in' else str(v)[:300]
        else:
            e.pop(k, None)
    with open(DATEI, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')
