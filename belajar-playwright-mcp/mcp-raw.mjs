// Klien MCP "mentah" — hanya pakai fetch + parse SSE, tanpa SDK.
// Menghubungkan ke server Playwright MCP di http://localhost:8931/mcp
const URL_MCP = "http://localhost:8931/mcp";
let sessionId = null, id = 0;

async function rpc(method, params) {
  const res = await fetch(URL_MCP, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream",
      ...(sessionId ? { "mcp-session-id": sessionId } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  if (!sessionId && res.headers.get("mcp-session-id")) sessionId = res.headers.get("mcp-session-id");
  const text = await res.text();
  // respons bisa berupa SSE ("event: message\ndata: {...}") atau JSON langsung
  const line = text.split("\n").find(l => l.startsWith("data:"));
  return JSON.parse(line ? line.slice(5).trim() : text);
}

await rpc("initialize", {
  protocolVersion: "2025-03-26",
  capabilities: {},
  clientInfo: { name: "demo-raw", version: "1.0.0" },
});
await fetch(URL_MCP, { method: "POST", headers: {
  "Content-Type": "application/json", "Accept": "application/json, text/event-stream",
  "mcp-session-id": sessionId },
  body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });

const tools = await rpc("tools/list", {});
console.log("Jumlah tool:", tools.result.tools.length);
console.log("Contoh tool:", tools.result.tools.slice(0, 8).map(t => t.name).join(", "));

const call = async (name, args) => {
  const r = await rpc("tools/call", { name, arguments: args });
  const out = (r.result?.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
  console.log(`\n===== ${name} =====\n` + out.slice(0, 1500));
  return out;
};

await call("browser_navigate", { url: "https://the-internet.herokuapp.com/login" });
const snap = await call("browser_snapshot", {});
// ambil ref untuk input username/password dari snapshot
const userRef = snap.match(/textbox[^\n]*#username[^\n]*ref=(e\d+)/)?.[1];
const passRef = snap.match(/textbox[^\n]*#password[^\n]*ref=(e\d+)/)?.[1];
const btnRef  = snap.match(/button "Login"[^\n]*ref=(e\d+)/)?.[1];
console.log("\nRefs ->", { userRef, passRef, btnRef });

await call("browser_fill_form", { fields: [
  { name: "Username", type: "textbox", ref: userRef, value: "tomsmith" },
  { name: "Password", type: "textbox", ref: passRef, value: "SuperSecretPassword!" },
]});
await call("browser_click", { element: "Login button", target: btnRef });
await call("browser_snapshot", {});
