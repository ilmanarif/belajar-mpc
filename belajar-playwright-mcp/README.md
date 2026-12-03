# Belajar Playwright MCP 🎭

Panduan belajar **Playwright MCP** (Model Context Protocol server dari Microsoft).

## 1. Apa itu MCP?

**Model Context Protocol (MCP)** adalah standar terbuka dari Anthropic yang menghubungkan
AI model (Claude, GPT, dll.) dengan tools eksternal melalui protokol berbasis JSON-RPC.

Arsitektur MCP ada 3 peran:

| Peran | Penjelasan | Contoh |
|---|---|---|
| **Host** | Aplikasi AI yang menaungi semuanya | Claude Desktop, Cursor, VS Code Copilot |
| **Client** | Komponen di host yang bicara dengan 1 server | Terbangun di dalam Claude Desktop |
| **Server** | Program yang menyediakan *tools*, *resources*, *prompts* | `@playwright/mcp` |

Analogi sederhana: MCP itu seperti **port USB-C untuk AI** — satu standar, banyak perangkat.

## 2. Apa itu Playwright MCP?

Server MCP resmi dari Microsoft yang memberi AI kemampuan mengontrol browser via Playwright:
- Navigasi URL, klik, ketik, drag-drop, upload file
- Membaca halaman lewat **accessibility tree** (bukan screenshot pixel — lebih murah & akurat)
- Ekstrak data, ambil screenshot, jalankan JavaScript, tangani dialog/tabs/network

Repository: https://github.com/microsoft/playwright-mcp

## 3. Menjalankan Server

```bash
# Cara cepat (tanpa install):
npx @playwright/mcp@latest

# Install lokal (sudah dilakukan di folder ini):
npm install @playwright/mcp
npx @playwright/mcp --version   # -> 0.0.86
```

Opsi penting:
```bash
npx @playwright/mcp --browser firefox        # pakai browser lain
npx @playwright/mcp --caps=vision,pdf        # aktifkan kapabilitas tambahan
npx @playwright/mcp --port 8931              # mode HTTP/SSE (untuk remote/web client)
npx @playwright/mcp --headless               # tanpa UI browser
npx @playwright/mcp --help                   # semua opsi
```

## 4. Konfigurasi di Client AI

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

### Cursor / VS Code (`.cursor/mcp.json` atau `.vscode/mcp.json`)
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

Setelah restart, coba prompt: *"Buka example.com dan ringkas isinya"*.

## 5. Tools yang Tersedia

Kumpulan utama (versi 0.0.8x):

- **Browser**: `browser_navigate`, `browser_go_back/forward`, `browser_resize`
- **Interaksi**: `browser_click`, `browser_type`, `browser_drag`, `browser_hover`,
  `browser_select_option`, `browser_press_key`, `browser_file_upload`, `browser_handle_dialog`
- **Observasi**: `browser_snapshot` (accessibility tree), `browser_take_screenshot`,
  `browser_console_messages`, `browser_network_requests`, `browser_evaluate`
- **Tab & storage**: `browser_tab_new/list/close`, `browser_storage_state`,
  `browser_set_storage_state`
- **Lainnya**: `browser_wait_for`, `browser_pdf_save`, `browser_install`

Yang membuat Playwright MCP istimewa: **`browser_snapshot`** mengembalikan struktur
aksesibilitas halaman (ref per elemen), sehingga AI bisa berkata
*"klik ref=f1e5"* alih-alih menebak selector CSS/XPath.

## 6. Latihan Praktik

1. Daftar ke https://lmarena.ai (client MCP berbasis web gratis) → tambahkan server
   Playwright MCP via SSE, lalu minta ia membuka website dan mengisi form.
2. Pasang di Claude Desktop/Cursor sesuai bagian 4, coba skenario:
   - "Cari 'best MCP servers 2026' di Google, buat tabel 5 hasilnya"
   - "Login ke situs demo (mis. https://the-internet.herokuapp.com/login) dengan user tomsmith"
   - "Buat file HTML lokal, buka di browser, screenshot, lalu verifikasi tampilannya"
3. Eksplorasi `--caps=devtools` lalu minta AI membaca error console & network request.

## 7. Langkah Lanjut: Buat MCP Server Sendiri

Pelajari SDK resmi: https://modelcontextprotocol.io (TypeScript: `@modelcontextprotocol/sdk`).
Konsep yang harus dikuasai: **Tools**, **Resources**, **Prompts**, transport **stdio** vs **SSE/HTTP**.

## 8. Keamanan

- AI yang mengontrol browser = bisa melakukan apa pun yang Anda minta. Gunakan akun/situs uji.
- Batasi dengan `--allowed-origins` / `--blocked-origins`.
- Jangan beri akses filesystem sensitif lewat kombinasi server lain.
