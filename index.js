const express = require("express");
const path = require("path");
const { Readable } = require("stream");

const app = express();

// API key sementara ditulis langsung di backend.
const API_KEY = "sk-pontalabs-FEq24_q-dJJZwp8fQLWWpp2KE-6PWBm28qwmaXBYxzjQoMUGM17jCGoxaEvtJuwtXO8XV9yY";
const UPSTREAM = "https://app.pontalabs.zone.id/api/downloader/tiktok";
const CDN = ["tiktokcdn.com", "tiktokcdn-eu.com", "tiktokcdn-us.com", "tiktok.com", "tiktokv.com", "byteoversea.com", "ibytedtos.com"];

function validTikTok(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && (u.hostname === "tiktok.com" || u.hostname.endsWith(".tiktok.com"));
  } catch (_) { return false; }
}
function validCdn(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && CDN.some(d => u.hostname === d || u.hostname.endsWith("." + d));
  } catch (_) { return false; }
}

app.get("/api/tiktok", async (req, res) => {
  const link = String(req.query.url || "");
  if (!validTikTok(link)) return res.status(400).json({ error: "Link harus berasal dari tiktok.com." });
  if (!API_KEY || API_KEY === "sk-pontalabs-FEq24_q-dJJZwp8fQLWWpp2KE-6PWBm28qwmaXBYxzjQoMUGM17jCGoxaEvtJuwtXO8XV9yY") {
    return res.status(500).json({ error: "Isi API_KEY di index.js terlebih dahulu." });
  }
  try {
    const upstream = await fetch(UPSTREAM + "?url=" + encodeURIComponent(link), {
      headers: { Authorization: "Bearer " + API_KEY }
    });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch (_) { return res.status(502).json({ error: "Respons API PontaLabs bukan JSON yang valid." }); }

    if (!upstream.ok || (data.status && Number(data.status) >= 400)) {
      return res.status(502).json({ error: data.message || data.error || `API PontaLabs menjawab HTTP ${upstream.status}.` });
    }
    const download = Array.isArray(data.download)
      ? data.download
      : (typeof data.download === "string" && data.download ? [data.download] : []);

    return res.json({
      title: data.title || "",
      creator: data.creator || "",
      id: data.id || "",
      isVideo: !!data.isVideo,
      duration: data.duration || "",
      views: data.views,
      like: data.like,
      author: data.author ? { nickname: data.author.nickname, username: data.author.username } : null,
      download,
      music: data.music ? { title: data.music.title || "", author: data.music.author || "", url: data.music.url || "" } : null,
      downloadUnavailable: download.length === 0
    });
  } catch (error) {
    return res.status(502).json({ error: "Gagal menghubungi API PontaLabs: " + error.message });
  }
});

app.get("/api/file", async (req, res) => {
  const url = String(req.query.u || "");
  if (!validCdn(url)) return res.status(400).json({ error: "Alamat file CDN tidak diizinkan." });
  const name = String(req.query.name || "tiktok").replace(/[^\w.\- ]+/g, "").slice(0, 80) || "tiktok";
  try {
    const upstream = await fetch(url, { redirect: "follow" });
    if (!upstream.ok) return res.status(502).json({ error: `File gagal diambil (${upstream.status}). Link mungkin kedaluwarsa.` });
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
    if (!upstream.body) return res.status(502).json({ error: "File kosong dari CDN." });
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    return res.status(502).json({ error: "Gagal mengambil file: " + error.message });
  }
});

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.use(express.static(__dirname));

// Vercel menggunakan export app; local Node menjalankan listener.
if (require.main === module) {
  const PORT = process.env.PORT || 7700;
  app.listen(PORT, "0.0.0.0", () => console.log(`Express aktif di http://localhost:${PORT}`));
}
module.exports = app;
