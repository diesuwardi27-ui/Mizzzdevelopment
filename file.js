export const config = { runtime: 'edge' };

const CDN = ['tiktokcdn.com', 'tiktokcdn-eu.com', 'tiktokcdn-us.com', 'tiktok.com', 'tiktokv.com', 'byteoversea.com', 'ibytedtos.com', 'muscdn.com'];

function fail(message, status) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function isCdn(u) {
  try {
    const p = new URL(u);
    return p.protocol === 'https:' && CDN.some(function (d) { return p.hostname === d || p.hostname.endsWith('.' + d); });
  } catch (e) {
    return false;
  }
}

export default async function handler(req) {
  if (req.method !== 'GET') return fail('Metode tidak didukung.', 405);

  const q = new URL(req.url).searchParams;
  const u = q.get('u') || '';
  if (!isCdn(u)) return fail('Alamat file tidak diizinkan.', 400);

  const name = String(q.get('name') || 'tiktok').replace(/[^\w.\- ]+/g, '').slice(0, 80) || 'tiktok';

  let r;
  try {
    r = await fetch(u, {
      redirect: 'follow',
      headers: {
        Referer: 'https://www.tiktok.com/',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36',
      },
    });
  } catch (e) {
    return fail('Gagal mengambil file.', 502);
  }

  if (!r.ok || !r.body) return fail('File tidak bisa diambil (' + r.status + '). Link mungkin kedaluwarsa.', 502);

  const headers = {
    'Content-Type': r.headers.get('content-type') || 'application/octet-stream',
    'Content-Disposition': 'attachment; filename="' + name + '"',
    'Cache-Control': 'no-store',
  };
  const len = r.headers.get('content-length');
  if (len) headers['Content-Length'] = len;

  return new Response(r.body, { status: 200, headers });
}
