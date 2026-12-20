export const config = { runtime: 'edge' };

const UPSTREAM = 'https://my.ponta.dpdns.org/api/downloader/tiktok';
const API_KEY = 'sk-pontalabs-FEq24_q-dJJZwp8fQLWWpp2KE-6PWBm28qwmaXBYxzjQoMUGM17jCGoxaEvtJuwtXO8XV9yY';

function allowedOrigin(req) {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  const host = new URL(req.url).host;
  if (origin) {
    try {
      const o = new URL(origin);
      if (o.host === host || o.hostname === 'localhost' || o.hostname === '127.0.0.1') return origin;
    } catch (e) {}
    return null;
  }
  if (site === 'cross-site') return null;
  return '';
}

function cors(origin) {
  const h = { 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
  if (origin) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, cors(origin)),
  });
}

function isTikTokPage(u) {
  try {
    const p = new URL(u);
    return p.protocol === 'https:' && (p.hostname === 'tiktok.com' || p.hostname.endsWith('.tiktok.com'));
  } catch (e) {
    return false;
  }
}

export default async function handler(req) {
  const origin = allowedOrigin(req);
  if (origin === null) return json({ error: 'Origin tidak diizinkan.' }, 403, '');
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== 'GET') return json({ error: 'Metode tidak didukung.' }, 405, origin);

  const link = new URL(req.url).searchParams.get('url') || '';
  if (!isTikTokPage(link)) return json({ error: 'Link harus dari tiktok.com.' }, 400, origin);

  const key = API_KEY === 'sk-pontalabs-FEq24_q-dJJZwp8fQLWWpp2KE-6PWBm28qwmaXBYxzjQoMUGM17jCGoxaEvtJuwtXO8XV9yY' ? process.env.PONTA_KEY : API_KEY;
  if (!key) return json({ error: 'API key belum diisi di api/tiktok.js.' }, 500, origin);

  let r;
  try {
    r = await fetch(UPSTREAM + '?url=' + encodeURIComponent(link), {
      headers: { 'x-api-key': key, Accept: 'application/json' },
    });
  } catch (e) {
    return json({ error: 'Gagal menghubungi layanan unduhan.' }, 502, origin);
  }

  let d = null;
  try {
    d = await r.json();
  } catch (e) {
    return json({ error: 'Layanan unduhan menjawab ' + r.status + ' (bukan JSON).' }, 502, origin);
  }

  if (!r.ok || !d || d.status === false || (typeof d.status === 'number' && d.status >= 400)) {
    return json({ error: (d && (d.message || d.error)) || 'Layanan unduhan menjawab ' + r.status + '.' }, 502, origin);
  }

  const list = Array.isArray(d.download) ? d.download : (typeof d.download === 'string' && d.download ? [d.download] : []);
  if (!list.length) return json({ error: 'Tautan unduhan tidak ditemukan untuk link ini.' }, 404, origin);

  const a = d.author || null;
  const m = d.music || null;
  return json({
    title: d.title || '',
    creator: d.creator || '',
    isVideo: !!d.isVideo,
    duration: d.duration || '',
    views: d.views,
    like: d.like,
    author: a ? { nickname: a.nickname, username: a.username } : null,
    download: list,
    music: m ? { title: m.title, author: m.author, url: m.url } : null,
  }, 200, origin);
}
