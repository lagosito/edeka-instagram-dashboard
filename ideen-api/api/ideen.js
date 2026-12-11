// Ideen-Werkstatt: Knopf im EDEKA-Dashboard -> startet .github/workflows/ideen.yml per workflow_dispatch.
// Braucht GITHUB_TOKEN (fine-grained, nur Repo lagosito/edeka-instagram-dashboard, Actions: Read and write).
const REPO = 'lagosito/edeka-instagram-dashboard';
const ORIGINS = ['https://edeka-dashboard.makehappen.de', 'https://lagosito.github.io'];
const ID = /^idee-[\w-]{1,40}$/;

function cors(req, res) {
  const o = req.headers.origin || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  if (ok) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return ok;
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
  if (!b || !/^\d{4}-W\d{2}$/.test(b.woche || '')) return res.status(400).json({ fehler: 'Woche ungültig' });
  const ids = (xs) => (Array.isArray(xs) ? xs : []).filter((x) => typeof x === 'string' && ID.test(x)).slice(0, 30);
  const auftrag = {
    woche: b.woche, fokus: String(b.fokus || '').slice(0, 300),
    fixiert: ids(b.fixiert), verworfen: ids(b.verworfen), offen: ids(b.offen), neu: !!b.neu,
  };

  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/ideen.yml/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'edeka-ideen',
    },
    body: JSON.stringify({ ref: 'main', inputs: { auftrag: JSON.stringify(auftrag) } }),
  });
  if (r.status !== 204) {
    const t = await r.text();
    return res.status(502).json({ fehler: 'GitHub hat abgelehnt', status: r.status, detail: t.slice(0, 300) });
  }
  return res.status(202).json({ gestartet: true, auftrag });
};
