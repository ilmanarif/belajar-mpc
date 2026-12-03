// Skrip ini berperan sebagai "AI client" untuk menguji server kita,
// memakai Client SDK — sama seperti yang dilakukan Claude Desktop.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["server.mjs"],
});

const client = new Client({ name: "klien-tes", version: "1.0.0" });
await client.connect(transport);

// 1. Daftar tool yang tersedia
const { tools } = await client.listTools();
console.log("🔧 Tools yang didaftarkan server:", tools.map(t => t.name).join(", "));

// 2. Panggil tool seperti yang akan dilakukan AI
const call = (name, args) =>
  client.callTool({ name, arguments: args }).then(r => console.log(`\n▶ ${name}:\n${r.content[0].text}`));

await call("buka",  { url: "https://the-internet.herokuapp.com/login" });
await call("ketik", { selector: "#username", teks: "tomsmith" });
await call("ketik", { selector: "#password", teks: "SuperSecretPassword!" });
await call("klik",  { selector: "button[type=submit]" });
await call("baca",  {});

await client.close();
