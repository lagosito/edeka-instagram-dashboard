"""Feste Codes (V-001, V-002 …) für jedes Video und jede Idee der Ideen-Werkstatt: data/social/codes.json.

Ein Code gehört für immer zu seinem Video: neue bekommen die nächste Nummer, gelöschte werden nie neu vergeben.
Läuft bei jeder eingereichten Idee (gast_speichern.py), bei build.py und wenn format_themen.json geändert wird (codes.yml).
"""
import json, os, re

SOC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'social')
ZIEL = os.path.join(SOC, 'codes.json')


def lade(name, leer):
    p = os.path.join(SOC, name)
    if not os.path.exists(p):
        return leer
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def vergeben():
    C = lade('codes.json', {'codes': {}})['codes']
    n = max([int(re.sub(r'\D', '', c)) for c in C.values()] or [0])
    ids = [v['id'] for t in lade('format_themen.json', {}).get('themen', []) for v in t.get('videos', []) + t.get('karten', [])]
    ids += [i['id'] for i in sorted(lade('gast_ideen.json', {}).get('ideen', []), key=lambda i: i.get('datum') or '')]
    neu = [i for i in dict.fromkeys(ids) if i not in C]
    for i in neu:
        n += 1
        C[i] = 'V-%03d' % n
    if neu or not os.path.exists(ZIEL):
        with open(ZIEL, 'w', encoding='utf-8') as f:
            json.dump({'codes': C}, f, ensure_ascii=False, indent=1)
            f.write('\n')
    return neu


if __name__ == '__main__':
    print('Neue Codes: %d' % len(vergeben()))
