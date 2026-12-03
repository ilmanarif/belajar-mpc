// =====================================================================
// MCP SERVER BROWSER SENDIRI — versi mini dari Playwright MCP
// =====================================================================
// Ini adalah latihan gabungan:
//   - MCP server  (SDK @modelcontextprotocol/sdk)  -> "bahasa" AI
//   - Playwright  (library playwright)             -> "otak" pengendali browser
//
// Konsepnya sama persis dengan Playwright MCP resmi, hanya saja kita
// buat sendiri dengan 4 tool sederhana supaya mudah dipelajari.
// =====================================================================

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { chromium } from "playwright";

// ---------------------------------------------------------------------
// STATE: satu browser yang tetap hidup selama server berjalan.
// (Playwright MCP resmi juga begitu: browser dibuat saat tool pertama
//  dipakai, lalu dipertahankan untuk panggilan berikutnya.)
// ---------------------------------------------------------------------
let browser = null;
let page = null;

async function ensurePage() {
  if (!page) {
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage();
  }
  return page;
}

// Helper standar: format hasil text untuk protokol MCP
const teks = (t) => ({ content: [{ type: "text", text: t }] });

// ---------------------------------------------------------------------
// 1. Buat objek server
// ---------------------------------------------------------------------
const server = new McpServer({
  name: "mcp-browser-sendiri",
  version: "1.0.0",
});

// ---------------------------------------------------------------------
// 2. Daftarkan tools — inilah yang "dilihat" oleh AI
// ---------------------------------------------------------------------

// TOOL: buka — navigasi ke URL
server.registerTool(
  "buka",
  {
    title: "Buka halaman web",
    description: "Navigasi browser ke sebuah URL dan tunggu sampai halaman termuat.",
    inputSchema: { url: z.string().describe("URL lengkap, contoh: https://example.com") },
  },
  async ({ url }) => {
    const p = await ensurePage();
    await p.goto(url, { waitUntil: "domcontentloaded" });
    return teks(`Berhasil membuka: ${p.url()}\nJudul halaman: "${await p.title()}"`);
  }
);

// TOOL: ketik — isi sebuah form field
server.registerTool(
  "ketik",
  {
    title: "Ketik ke dalam input",
    description: "Mengisi suatu elemen form (CSS selector) dengan teks.",
    inputSchema: {
      selector: z.string().describe("CSS selector, contoh: #username"),
      teks: z.string().describe("Teks yang diketik"),
    },
  },
  async ({ selector, teks: nilai }) => {
    const p = await ensurePage();
    await p.fill(selector, nilai);
    return teks(`Tersimpan di "${selector}": ${nilai}`);
  }
);

// TOOL: klik — menekan sebuah elemen
server.registerTool(
  "klik",
  {
    title: "Klik elemen",
    description: "Mengklik elemen berdasarkan CSS selector.",
    inputSchema: { selector: z.string().describe("CSS selector, contoh: button[type=submit]") },
  },
  async ({ selector }) => {
    const p = await ensurePage();
    await p.click(selector);
    await p.waitForLoadState("domcontentloaded");
    return teks(`Diklik: "${selector}". Sekarang di: ${p.url()}`);
  }
);

// TOOL: baca — ambil teks halaman (pengganti "browser_snapshot")
server.registerTool(
  "baca",
  {
    title: "Baca teks halaman",
    description:
      "Mengambil seluruh teks yang terlihat di halaman saat ini, supaya AI bisa 'melihat' isinya.",
    inputSchema: {},
  },
  async () => {
    const p = await ensurePage();
    const isi = await p.evaluate(() => document.body.innerText.slice(0, 3000));
    return teks(`--- ISI HALAMAN ${p.url()} ---\n${isi}`);
  }
);

// ---------------------------------------------------------------------
// 3. Jalankan lewat stdio (stdin/stdout JSON-RPC)
// ---------------------------------------------------------------------
await server.connect(new StdioServerTransport());
console.error("✅ mcp-browser-sendiri jalan (stdio). Browser dibuat saat tool pertama dipakai.");

// Bersihkan browser saat server dimatikan
process.on("SIGINT", async () => {
  await browser?.close();
  process.exit(0);
});
