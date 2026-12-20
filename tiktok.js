// Fungsi Vercel: mengambil info TikTok. API key diambil dari Environment Variable PONTA_KEY.
const UPSTREAM = "https://my.ponta.dpdns.org/api/downloader/tiktok";

function isTikTokPage(u) {
  try {
    const p = new URL(u);
    return p.protocol === "https:" && (p.hostname === "tiktok.com" || p.hostname.endsWith(".tiktok.com"));
  } catch (e) {
    return false;
  }
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).send(JSON.stringify({ error: "Metode tidak didukung." }));

  const link = (req.query && req.query.url) || "";
  if (!isTikTokPage(link)) return res.status(400).send(JSON.stringify({ error: "Link harus dari tiktok.com." }));
  if (!process.env.PONTA_KEY) return res.status(500).send(JSON.stringify({ error: "PONTA_KEY belum diatur di Vercel." }));

  try {
    const r = await fetch(UPSTREAM + "?url=" + encodeURIComponent(link), {
      headers: { Authorization: "Bearer " + process.env.PONTA_KEY },
    });
    if (!r.ok) return res.status(502).send(JSON.stringify({ error: "Layanan unduhan menjawab " + r.status + "." }));
    const d = await r.json();
    const a = d.author || null;
    const m = d.music || null;
    return res.status(200).send(JSON.stringify({
      title: d.title || "",
      creator: d.creator || "",
      isVideo: !!d.isVideo,
      duration: d.duration || "",
      views: d.views,
      like: d.like,
      author: a ? { nickname: a.nickname, username: a.username } : null,
      download: Array.isArray(d.download) ? d.download : [],
      music: m ? { title: m.title, author: m.author, url: m.url } : null,
    }));
  } catch (e) {
    return res.status(502).send(JSON.stringify({ error: "Gagal menghubungi layanan unduhan." }));
  }
};
