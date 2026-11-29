#!/usr/bin/env python3
"""Rebuild monterey-chip-bed-spots.kml from map-pins.json beside it. Run after changing pins."""
import html, json, os
from xml.dom import minidom
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(here + "/map-pins.json"))
TIER = {'K': 'Known patch', 'P': 'Psilocybe recorded', 'A': 'Psilocybe recorded, location approximate', 'C': 'Candidate site', 'W': 'Candidate site, thin evidence'}
ICON = {'K': 'red-stars', 'P': 'purple-circle', 'A': 'purple-blank', 'C': 'orange-circle', 'W': 'ylw-blank'}
G = lambda x: x['id'].startswith('gc-') or x['id'] == 'poppy'
pen = lambda t: (lambda x: not G(x) and x['reg'] == 'pen' and x['t'] in t)
FOLD = [('Golf courses', G), ('Known patches', pen('K')), ('Psilocybe recorded', pen('PA')), ('Candidate sites', pen('C')), ('Thin-evidence candidates', pen('W')), ('Santa Cruz side', lambda x: x['reg'] != 'pen')]
esc = lambda s: html.escape(s or '', quote=False)
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<kml xmlns="http://www.opengis.net/kml/2.2">', '<Document>', '<name>Monterey Bay chip-bed spots</name>',
       '<description>Psilocybe records and likely wood-chip beds around Monterey Bay. Nothing here was checked on the ground.</description>']
for t, i in ICON.items():
    out.append(f'<Style id="t{t}"><IconStyle><scale>1.1</scale><Icon><href>http://maps.google.com/mapfiles/kml/paddle/{i}.png</href></Icon></IconStyle></Style>')
tot = 0
for name, f in FOLD:
    rows = sorted([x for x in P if f(x)], key=lambda x: ('KPACW'.index(x['t']), x['name']))
    out.append(f'<Folder><name>{esc(name)} ({len(rows)})</name>')
    for x in rows:
        tot += 1
        d = [f"<b>{esc(TIER[x['t']])}</b> · {esc(x['city'])}", esc(x['why'])] + [esc(x[k]) for k in ('ev', 'gal') if x.get(k)]
        if x.get('access'): d.append('Access: ' + esc(x['access']))
        d += [f'<a href="{html.escape(s["u"])}">{esc(s["l"])}</a>' for s in x.get('src') or []]
        d.append(f'{x["lat"]:.5f}, {x["lng"]:.5f}')
        desc = '<br><br>'.join(d).replace(']]>', ']] >')
        out.append(f'<Placemark><name>{esc(x["name"])}</name><styleUrl>#t{x["t"]}</styleUrl><description><![CDATA[{desc}]]></description><Point><coordinates>{x["lng"]:.6f},{x["lat"]:.6f},0</coordinates></Point></Placemark>')
    out.append('</Folder>')
out += ['</Document>', '</kml>']
fn = here + '/monterey-chip-bed-spots.kml'
open(fn, 'w', encoding='utf-8').write('\n'.join(out))
assert tot == len(P) == len(minidom.parse(fn).getElementsByTagName('Placemark')), 'every pin must land in exactly one folder'
print(f'{tot} pins written to {fn}')
