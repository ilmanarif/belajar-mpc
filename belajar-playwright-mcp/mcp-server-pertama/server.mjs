// MCP Server pertama — contoh sederhana sesuai dokumentasi modelcontextprotocol.io
// Jalankan: node server.mjs   (mode stdio, menunggu koneksi dari client)
// Uji manual: npx @modelcontextprotocol/inspector node server.mjs

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// 1. Buat instance server
const server = new McpServer({
  name: "server-pertama",
  version: "1.0.0",
});

// 2. Daftarkan TOOL: fungsi yang bisa dipanggil AI
server.registerTool(
  "tambah",
  {
    title: "Penjumlahan",
    description: "Menjumlahkan dua angka",
    inputSchema: {
      a: z.number().describe("angka pertama"),
      b: z.number().describe("angka kedua"),
    },
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a} + ${b} = ${a + b}` }],
  })
);

// 3. Daftarkan RESOURCE: data yang bisa dibaca AI (mirip GET endpoint)
server.registerResource(
  "info",
  "about:server",
  { title: "Info Server", description: "Tentang server ini" },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: "Halo! Ini MCP server latihan saya yang pertama.",
      },
    ],
  })
);

// 4. Jalankan lewat transport stdio (stdin/stdout)
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("✅ MCP server berjalan (stdio). Tunggu koneksi client...");
