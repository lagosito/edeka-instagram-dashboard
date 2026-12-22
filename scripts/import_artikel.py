"""Artikelplanung (Excel von EDEKA Minden-Hannover) -> data/artikelplanung.json

Aufruf:  python scripts/import_artikel.py Pfad/zur/Artikelplanung_online_extern.xlsx

Liest jedes Blatt "KW<nn>" und übernimmt nur die Artikelnamen (nach Priorität)
und die Kanäle (Social Media Berlin, Radio, Websites). Kontaktdaten aus dem
Blatt "Vorgaben" werden bewusst NICHT übernommen, das JSON ist öffentlich.
Bestehende Wochen bleiben erhalten, neue Wochen kommen dazu, gleiche KW wird
mit der neuen Datei überschrieben.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path

import openpyxl

OUT = Path(__file__).resolve().parent.parent / 'data' / 'artikelplanung.json'
ROWS = {'social': 'social', 'radio': 'radio', 'web': 'web'}  # Zeilen "Social-Media", "Radio (türkisch/Standard)", "Websites"/"Webites"


def week_year(kw, today=None):
    """Planung läuft immer 1-2 Wochen voraus: KW kleiner als die aktuelle gehört ins nächste Jahr."""
    today = today or dt.date.today()
    y, cur, _ = today.isocalendar()
    return y + 1 if kw < cur - 10 else y


def monday(year, kw):
    return dt.date.fromisocalendar(year, kw, 1)


def read(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    weeks = {}
    for ws in wb.worksheets:
        m = re.fullmatch(r'\s*KW\s*(\d{1,2})\s*', ws.title, re.I)
        if not m:
            continue
        kw = int(m.group(1))
        rows = [list(r) for r in ws.iter_rows(values_only=True)]
        names = rows[1] if len(rows) > 1 else []
        chan = {}
        for r in rows[2:]:
            label = str(r[0] or '').lower()
            for key, word in ROWS.items():
                if label.startswith(word) and any(str(x or '').strip().lower() == 'x' for x in r[1:]):
                    chan.setdefault(key, []).append(r)
        arts = []
        for i in range(1, len(names)):
            n = names[i]
            if n is None or not str(n).strip():
                continue
            arts.append({
                'p': len(arts) + 1,
                'n': ' '.join(str(n).split()),
                'k': [k for k, rs in chan.items() if any(i < len(r) and str(r[i] or '').strip().lower() == 'x' for r in rs)],
            })
        if not arts:
            print(f'KW {kw}: Artikel stehen nur als Bilder in der Datei, bitte von Hand in artikelplanung.json eintragen')
        if arts:
            y = week_year(kw)
            weeks[f'{y}-W{kw:02d}'] = {'kw': kw, 'von': monday(y, kw).isoformat(), 'arts': arts}
    return weeks


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    new = read(sys.argv[1])
    old = json.loads(OUT.read_text()) if OUT.exists() else {'weeks': {}}
    old['weeks'].update(new)
    old['weeks'] = dict(sorted(old['weeks'].items()))
    old['quelle'] = 'Artikelplanung EDEKA Minden-Hannover (online extern), Stand ' + dt.date.today().strftime('%d.%m.%Y')
    OUT.write_text(json.dumps(old, ensure_ascii=False, indent=1) + '\n')
    for k, w in new.items():
        print(k, f"({w['von']})", len(w['arts']), 'Artikel:', ', '.join(a['n'] for a in w['arts'][:3]), '…')


if __name__ == '__main__':
    main()
