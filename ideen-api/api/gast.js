// Gast-Ideen: Ideen von außen (z. B. Coray) in die Ideen-Werkstatt bringen, ohne Zugang zum Repo.
// Startet .github/workflows/gast.yml per workflow_dispatch; der Lauf schreibt nur data/social/gast_ideen.json.
// Löschen geht nur mit dem Schlüssel, der beim Anlegen im Browser erzeugt wurde: hier wird er gehasht,
// ins Repo kommt nur der Hash. Gleicher GITHUB_TOKEN wie /api/plan.
const crypto = require('crypto');
const REPO = 'lagosito/edeka-instagram-dashboard';
const ORIGINS = ['https://edeka-dashboard.makehappen.de', 'https://lagosito.github.io'];
const ID = /^g-[a-z0-9]{8,24}$/;
const DOK = /^https:\/\/res\.cloudinary\.com\/dpznuk5uj\/(image|raw|video)\/upload\/[\w/.-]*edeka\/ideen-dokumente\/[\w.-]+$/;
const SCHLUESSEL = /^[A-Za-z0-9-]{20,80}$/;

function cors(req, res) {
  const o = req.headers.origin || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  if (ok) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return ok;
}

const txt = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const hash = (s) => crypto.createHash('sha256').update('edeka-gast:' + s).digest('hex');

/* Angaben zu einer Arbeit im Tab Works: an = in Works, fo = Format, in = nur intern, d = schon gepostet am, ig = Instagram-Link. Nur mitgeschickte Felder ändern sich. */
function arbeit(w) {
  if (!w || typeof w !== 'object') return null;
  const o = {};
  if ('an' in w) o.an = !!w.an;
  if ('in' in w) o.in = !!w.in;
  if ('fo' in w) o.fo = typeof w.fo === 'string' ? w.fo.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
  if ('d' in w) { if (w.d && !/^\d{4}-\d{2}-\d{2}$/.test(w.d)) return null; o.d = w.d || ''; }
  if ('ig' in w) { if (w.ig && !/^https:\/\/(www\.)?instagram\.com\/[^\s"'<>]{3,200}$/.test(w.ig)) return null; o.ig = w.ig || ''; }
  return Object.keys(o).length ? o : null;
}

const doks = (L) => (Array.isArray(L) ? L : []).slice(0, 10)
  .map((d) => ({ name: txt(d && d.name, 120) || 'Dokument', url: txt(d && d.url, 500), seiten: Math.min(300, Math.max(0, parseInt(d && d.seiten, 10) || 0)) }));

/* Bearbeiten in der Teamansicht oder auf idee.html: nur mitgeschickte Felder ändern sich, der alte Stand bleibt im Git-Verlauf. */
function aendern(b) {
  const a = { art: 'aendern', id: b.id };
  if ('titel' in b) { a.titel = txt(b.titel, 120); if (!a.titel) return { fehler: 'Titel fehlt' }; }
  if ('idee' in b) a.idee = txt(b.idee, 10000);
  if ('kategorie' in b) a.kategorie = txt(b.kategorie, 80);
  if ('link' in b) { a.link = txt(b.link, 500); if (a.link && !/^https:\/\/[^\s"'<>]+$/.test(a.link)) return { fehler: 'Link muss mit https:// beginnen' }; }
  if ('dateien' in b) { a.dateien = doks(b.dateien); if (!a.dateien.every((d) => DOK.test(d.url))) return { fehler: 'Dokument ungültig' }; }
  if (Object.keys(a).length < 3) return { fehler: 'Keine Änderung' };
  return { auftrag: a };
}

function pruefen(b) {
  if (!b || typeof b !== 'object') return { fehler: 'Auftrag fehlt' };
  if (!ID.test(b.id || '')) return { fehler: 'ID ungültig' };
  if (b.art === 'aendern') return aendern(b);
  if (!SCHLUESSEL.test(b.schluessel || '')) return { fehler: 'Schlüssel ungültig' };
  const th = hash(b.schluessel);
  if (b.art === 'weg') return { auftrag: { art: 'weg', id: b.id, th } };
  if (b.art !== 'neu') return { fehler: 'Unbekannte Art' };
  const titel = txt(b.titel, 120), idee = txt(b.idee, 10000), kategorie = txt(b.kategorie, 80), von = txt(b.von, 40) || 'Gast';
  let link = txt(b.link, 500);
  if (!titel) return { fehler: 'Titel fehlt' };
  const dateien = doks(b.dateien);
  if (!dateien.every((d) => DOK.test(d.url))) return { fehler: 'Dokument ungültig' };
  if (!idee && !link && !dateien.length) return { fehler: 'Idee, Video oder Dokument fehlt' };
  if (link && !/^https:\/\/[^\s"'<>]+$/.test(link)) return { fehler: 'Link muss mit https:// beginnen' };
  const w = b.w ? arbeit(b.w) : null;
  if (b.w && !w) return { fehler: 'Datum oder Instagram-Link ungültig' };
  return { auftrag: { art: 'neu', id: b.id, th, titel, idee, kategorie, link, von, dateien, datum: new Date().toISOString(), ...(w ? { w } : {}) } };
}

module.exports = async (req, res) => {
  const ok = cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ bereit: !!process.env.GITHUB_TOKEN });
  if (req.method !== 'POST') return res.status(405).json({ fehler: 'Nur POST' });
  if (!ok) return res.status(403).json({ fehler: 'Nur aus dem Dashboard' });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ fehler: 'GITHUB_TOKEN fehlt in Vercel' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const p = pruefen(b);
  if (p.fehler) return res.status(400).json({ fehler: p.fehler });

  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/gast.yml/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'edeka-gast',
    },
    body: JSON.stringify({ ref: 'main', inputs: { auftrag: JSON.stringify(p.auftrag) } }),
  });
  if (r.status !== 204) {
    const t = await r.text();
    return res.status(502).json({ fehler: 'GitHub hat abgelehnt', status: r.status, detail: t.slice(0, 300) });
  }
  return res.status(202).json({ gestartet: true, art: p.auftrag.art, id: p.auftrag.id });
};
