// Fungsi Vercel: meneruskan file dari server TikTok agar tombol Simpan langsung menyimpan.
const { Readable } = require("stream");

const CDN = ["tiktokcdn.com", "tiktokcdn-eu.com", "tiktokcdn-us.com", "tiktok.com", "tiktokv.com", "byteoversea.com", "ibytedtos.com"];
const MAX_FILE = 4 * 1024 * 1024; // batas respons fungsi Vercel gratis sekitar 4,5 MB

function isCdn(u) {
  try {
    const p = new URL(u);
    return p.protocol === "https:" && CDN.some((d) => p.hostname === d || p.hostname.endsWith("." + d));
  } catch (e) {
    return false;
  }
}

module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).end();
  const u = (req.query && req.query.u) || "";
  if (!isCdn(u)) return res.status(400).json({ error: "Alamat file tidak diizinkan." });
  const name = String((req.query && req.query.name) || "tiktok").replace(/[^\w.\- ]+/g, "").slice(0, 80) || "tiktok";

  try {
    const r = await fetch(u, { redirect: "follow" });
    if (!r.ok) return res.status(502).json({ error: "File tidak bisa diambil (" + r.status + "). Link mungkin kedaluwarsa." });
    const size = Number(r.headers.get("content-length") || 0);
    if (size > MAX_FILE) {
      return res.status(413).json({ error: "File terlalu besar untuk Vercel gratis. Buka linknya langsung." });
    }
    res.setHeader("Content-Type", r.headers.get("content-type") || "application/octet-stream");
    res.setHeader("Content-Disposition", 'attachment; filename="' + name + '"');
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.status(502).json({ error: "Gagal mengambil file." });
  }
};
