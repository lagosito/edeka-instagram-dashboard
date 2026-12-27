// Redaktionsplan: Änderungen aus dem EDEKA-Dashboard für alle speichern.
// Startet .github/workflows/plan.yml per workflow_dispatch; der Lauf schreibt data/redaktionsplan.json
// bzw. ein Vorschaubild nach img/plan/<Karten-ID>.jpg. Gleicher GITHUB_TOKEN wie /api/ideen (Actions: Read and write).
const REPO = 'lagosito/edeka-instagram-dashboard';
const ORIGINS = ['https://edeka-dashboard.makehappen.de', 'https://lagosito.github.io'];
const zlib = require('zlib');
const KARTE = /^[\w-]{1,40}$/;
const MAX = 60000; // GitHub erlaubt höchstens 65 535 Zeichen pro workflow_dispatch

function cors(req, res) {
  const o = req.headers.origin || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  if (ok) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return ok;
}

function pruefen(b) {
  if (!b || typeof b !== 'object') return { fehler: 'Auftrag fehlt' };
  if (b.art === 'plan') {
    const p = b.plan;
    if (!p || !Array.isArray(p.entries) || p.entries.length > 500) return { fehler: 'Plan ungültig' };
    if (typeof p.updated !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(p.updated)) return { fehler: 'Zeitstempel fehlt' };
    /* Schutz: Das Dashboard schickt den Stand mit, auf dem die Änderung beruht. Fehlt er, ist es eine alte offene Seite, die fremde Karten überschreiben würde. */
    if (!('base' in b) || (b.base !== null && typeof b.base !== 'string')) return { status: 409, fehler: 'Alte Version des Dashboards, bitte Seite neu laden' };
    const plan = { entries: p.entries, weekNotes: p.weekNotes || {}, holidays: p.holidays || {}, updated: p.updated };
    return { auftrag: { art: 'plan', base: b.base, plan } };
  }
  if (b.art === 'bild' || b.art === 'bild-weg') {
    if (!KARTE.test(b.id || '')) return { fehler: 'Karten-ID ungültig' };
    if (b.art === 'bild-weg') return { auftrag: { art: 'bild-weg', id: b.id } };
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.bild || '');
    if (!m) return { fehler: 'Bild muss JPEG sein' };
    return { auftrag: { art: 'bild', id: b.id, bild: m[1] } };
  }
  if (b.art === 'freigabe') {
    if (!KARTE.test(b.id || '')) return { fehler: 'Video-ID ungültig' };
    if (!['ok', 'frei', 'an', 'aend'].includes(b.st)) return { fehler: 'Status ungültig' };
    const k = typeof b.k === 'string' ? b.k.trim().slice(0, 1000) : '';
    if (b.st === 'aend' && !k) return { fehler: 'Kommentar fehlt' };
    return { auftrag: b.st === 'aend' ? { art: 'freigabe', id: b.id, st: b.st, k } : { art: 'freigabe', id: b.id, st: b.st } };
  }
  if (b.art === 'ordnung') {
    /* Reihenfolge der Formate („themen“) oder der Ideen in einem Format (Format-ID): nur die geänderten Listen */
    const l = b.listen;
    if (!l || typeof l !== 'object' || Array.isArray(l)) return { fehler: 'Reihenfolge ungültig' };
    const k = Object.keys(l);
    if (!k.length || k.length > 100 || !k.every((x) => KARTE.test(x) && Array.isArray(l[x]) && l[x].length <= 300 && l[x].every((i) => typeof i === 'string' && KARTE.test(i)))) return { fehler: 'Reihenfolge ungültig' };
    return { auftrag: { art: 'ordnung', listen: l } };
  }
  return { fehler: 'Unbekannte Art' };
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
  if (p.fehler) return res.status(p.status || 400).json({ fehler: p.fehler });
  let auftrag = JSON.stringify(p.auftrag);
  /* Großer Plan: gepackt schicken, damit er auch mit vielen Karten und Captions unter der Grenze von GitHub bleibt */
  if (p.auftrag.art === 'plan' && auftrag.length > 20000) auftrag = JSON.stringify({ art: 'plan', base: p.auftrag.base, gz: zlib.gzipSync(JSON.stringify(p.auftrag.plan)).toString('base64') });
  if (auftrag.length > MAX) return res.status(413).json({ fehler: 'Zu groß für einen Auftrag' });

  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/plan.yml/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'edeka-plan',
    },
    body: JSON.stringify({ ref: 'main', inputs: { auftrag } }),
  });
  if (r.status !== 204) {
    const t = await r.text();
    return res.status(502).json({ fehler: 'GitHub hat abgelehnt', status: r.status, detail: t.slice(0, 300) });
  }
  return res.status(202).json({ gestartet: true, art: p.auftrag.art });
};
