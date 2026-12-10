#!/usr/bin/env python3
"""Anlässe für @edeka.berlin: Feiertage (Berlin), Handelsanlässe, Saisonware und Berliner Termine.

Aufruf:  python3 momente_de.py YYYY-MM [--vorlauf 1] [--eigene eigene.json]
Ausgabe: JSON-Liste aller Anlässe im Zielmonat und in den --vorlauf Folgemonaten, mit
         Datum (oder "nachschlagen", wenn es jedes Jahr wechselt und per Websuche geprüft werden muss),
         Art, KW, ab wann darauf hingearbeitet wird (posten_ab) und einem Hinweis.
Berechnete Daten (Ostern und alles, was daran hängt, Advent, Muttertag, Black Friday) sind exakt.
"nachschlagen"-Daten werden nie geraten.
eigene.json (optional): [{"datum": "MM-TT" oder "YYYY-MM-TT", "name": "...", "hinweis": "..."}]
"""
import argparse, json, sys
from datetime import date, timedelta

# (Monat, Tag, id, Name, Art, Vorlauf in Tagen, Hinweis)
FEST = [
    (1, 1, 'neujahr', 'Neujahr', 'feiertag', 5, 'Jahresstart: Vorsätze, Neustart, Rückblick'),
    (2, 14, 'valentinstag', 'Valentinstag', 'handel', 14, 'Blumen, Pralinen, Dinner für zwei'),
    (3, 8, 'frauentag', 'Internationaler Frauentag (Feiertag in Berlin)', 'feiertag', 5, 'In Berlin arbeitsfrei: Öffnungszeiten! Inhaltlich nur mit echtem Bezug'),
    (5, 1, 'tag-der-arbeit', 'Tag der Arbeit', 'feiertag', 7, 'Märkte zu: Einkauf am Vortag, Grill- und Ausflugsstart'),
    (6, 24, 'spargel-ende', 'Ende der Spargelsaison (Johannistag)', 'saison', 7, 'Letzte Chance auf regionalen Spargel'),
    (10, 3, 'einheit', 'Tag der Deutschen Einheit', 'feiertag', 5, 'Märkte zu: Einkauf am Vortag'),
    (10, 31, 'halloween', 'Halloween', 'kultur', 14, 'Kürbis, Süßes, Party'),
    (11, 11, 'martinstag', 'Martinstag', 'kultur', 7, 'Gans, Laternen, Weckmann'),
    (12, 6, 'nikolaus', 'Nikolaus', 'kultur', 10, 'Stiefel füllen'),
    (12, 24, 'heiligabend', 'Heiligabend', 'feiertag', 21, 'Letzter Einkaufstag, verkürzte Öffnungszeiten'),
    (12, 25, 'weihnachten-1', '1. Weihnachtstag', 'feiertag', 21, 'Festessen'),
    (12, 26, 'weihnachten-2', '2. Weihnachtstag', 'feiertag', 21, 'Märkte zu'),
    (12, 31, 'silvester', 'Silvester', 'handel', 10, 'Raclette, Fondue, Sekt, Party'),
]

# Saisonfenster (Monat von, Monat bis): Erfahrungswerte für Deutschland, Beginn je nach Wetter
SAISON = [
    ('spargel', 'Spargelsaison (Beelitz und Brandenburg)', 4, 6, 'Region-Thema stark für Berlin; Start je nach Wetter Anfang/Mitte April'),
    ('erdbeeren', 'Erdbeersaison (Brandenburg)', 5, 7, 'Frische und Region'),
    ('grill', 'Grillsaison', 5, 8, 'Grillgut, Salate, Getränke'),
    ('kuerbis', 'Kürbissaison', 9, 11, 'Rezepte, Halloween'),
    ('gruenkohl', 'Grünkohl und Wintergemüse', 11, 2, 'Wintergerichte'),
    ('gluehwein', 'Glühwein und Lebkuchen', 11, 12, 'Advent'),
]

# Jedes Jahr anders: Datum per Websuche prüfen
NACHSCHLAGEN = [
    (1, 'gruene-woche', 'Internationale Grüne Woche Berlin', 'berlin', 'Food-Messe in Berlin: Region, Lieferanten'),
    (2, 'berlinale', 'Berlinale', 'berlin', 'Kino-Bezug, Popcorn, Snacks'),
    (2, 'ramadan', 'Ramadan-Beginn', 'kultur', 'Iftar, Datteln; nur respektvoll und mit echtem Sortimentsbezug'),
    (3, 'zeitumstellung', 'Zeitumstellung Sommerzeit', 'saison', 'Längere Abende'),
    (6, 'fussball', 'Fußball-Turniere (EM/WM, falls im Jahr)', 'kultur', 'Public Viewing, Snacks, Getränke'),
    (7, 'sommerferien', 'Sommerferien Berlin', 'berlin', 'Picknick, Ausflug, Lunchbox; Termine der Senatsverwaltung'),
    (8, 'schulanfang', 'Schulanfang Berlin', 'berlin', 'Pausenbrot, Schultüte'),
    (9, 'marathon', 'Berlin-Marathon', 'berlin', 'Sport, Energie, Region'),
    (9, 'oktoberfest', 'Oktoberfest-Zeit', 'kultur', 'Brezn, Weißwurst, Bier'),
    (10, 'herbstferien', 'Herbstferien Berlin', 'berlin', 'Familie'),
    (6, 'karneval-kulturen', 'Karneval der Kulturen', 'berlin', 'Vielfalt, Streetfood; nur mit echtem Bezug'),
]


def ostern(j):
    a, b, c = j % 19, j // 100, j % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    mo = (h + l - 7 * m + 114) // 31
    ta = ((h + l - 7 * m + 114) % 31) + 1
    return date(j, mo, ta)


def nter_wochentag(j, m, wt, n):
    d = date(j, m, 1)
    d += timedelta(days=(wt - d.weekday()) % 7)
    return d + timedelta(weeks=n - 1)


def berechnet(j):
    o = ostern(j)
    weihn = date(j, 12, 25)
    advent4 = weihn - timedelta(days=(weihn.weekday() + 1) % 7 or 7)
    bf = nter_wochentag(j, 11, 3, 4) + timedelta(days=1)  # Freitag nach Thanksgiving (US)
    return [
        (o - timedelta(days=48), 'rosenmontag', 'Rosenmontag (Karneval)', 'kultur', 7, 'In Berlin kaum Thema; nur leicht'),
        (o - timedelta(days=2), 'karfreitag', 'Karfreitag', 'feiertag', 14, 'Märkte zu; Fisch'),
        (o, 'ostern', 'Ostersonntag', 'feiertag', 21, 'Ostereier, Osterbrunch, Lamm; Märkte zu'),
        (o + timedelta(days=1), 'ostermontag', 'Ostermontag', 'feiertag', 21, 'Märkte zu'),
        (o + timedelta(days=39), 'himmelfahrt', 'Christi Himmelfahrt / Vatertag', 'feiertag', 10, 'Märkte zu; Bollerwagen, Grill'),
        (o + timedelta(days=49), 'pfingsten', 'Pfingstsonntag', 'feiertag', 7, 'Langes Wochenende'),
        (o + timedelta(days=50), 'pfingstmontag', 'Pfingstmontag', 'feiertag', 7, 'Märkte zu'),
        (nter_wochentag(j, 5, 6, 2), 'muttertag', 'Muttertag', 'handel', 14, 'Blumen, Frühstück; behutsam, nicht für alle leicht'),
        (bf, 'black-friday', 'Black Friday', 'handel', 14, 'Preis-Kampagnen; mit App-Angeboten verbinden'),
        (advent4 - timedelta(weeks=3), 'advent-1', '1. Advent', 'kultur', 14, 'Adventsstart, Plätzchen'),
        (advent4 - timedelta(weeks=2), 'advent-2', '2. Advent', 'kultur', 7, ''),
        (advent4 - timedelta(weeks=1), 'advent-3', '3. Advent', 'kultur', 7, ''),
        (advent4, 'advent-4', '4. Advent', 'kultur', 7, 'Letzte Woche vor Weihnachten'),
    ]


def eintrag(d, id_, name, art, vorlauf, hinweis):
    return {'datum': d.isoformat(), 'kw': d.isocalendar()[1], 'id': id_, 'name': name, 'art': art,
            'posten_ab': (d - timedelta(days=vorlauf)).isoformat(), 'hinweis': hinweis}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('monat')
    ap.add_argument('--vorlauf', type=int, default=1)
    ap.add_argument('--eigene')
    a = ap.parse_args()
    j, m = map(int, a.monat.split('-'))
    monate = []
    for i in range(a.vorlauf + 1):
        mm, jj = (m - 1 + i) % 12 + 1, j + (m - 1 + i) // 12
        monate.append((jj, mm))
    aus = []
    for jj, mm in monate:
        for (mo, ta, *rest) in FEST:
            if mo == mm:
                aus.append(eintrag(date(jj, mo, ta), *rest))
        for (d, *rest) in berechnet(jj):
            if d.month == mm:
                aus.append(eintrag(d, *rest))
        for (id_, name, von, bis, hinweis) in SAISON:
            drin = (von <= mm <= bis) if von <= bis else (mm >= von or mm <= bis)
            if drin:
                aus.append({'datum': 'ganzer Monat', 'id': id_, 'name': name, 'art': 'saison',
                            'monat': '%d-%02d' % (jj, mm), 'hinweis': hinweis})
        for (mo, id_, name, art, hinweis) in NACHSCHLAGEN:
            if mo == mm:
                aus.append({'datum': 'nachschlagen', 'id': id_, 'name': name, 'art': art,
                            'monat': '%d-%02d' % (jj, mm), 'hinweis': hinweis + ' (Datum für %d per Websuche prüfen)' % jj})
        if a.eigene:
            for e in json.load(open(a.eigene, encoding='utf-8')):
                t = e['datum'].split('-')
                d = date(int(t[0]), int(t[1]), int(t[2])) if len(t) == 3 else date(jj, int(t[0]), int(t[1]))
                if (d.year, d.month) == (jj, mm):
                    aus.append(eintrag(d, 'eigen-' + e['name'].lower().replace(' ', '-'), e['name'], 'eigen', 14, e.get('hinweis', '')))
    aus.sort(key=lambda x: x['datum'] if x['datum'][0].isdigit() else '9' + x.get('monat', ''))
    json.dump(aus, sys.stdout, ensure_ascii=False, indent=1)
    print()


if __name__ == '__main__':
    main()
