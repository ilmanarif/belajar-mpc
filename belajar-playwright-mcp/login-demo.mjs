// Demo: login the-internet.herokuapp.com via Playwright MCP (raw JSON-RPC)
const URL_MCP = "http://localhost:8931/mcp";
let sessionId = null, id = 0;

async function rpc(method, params) {
  const res = await fetch(URL_MCP, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream",
      ...(sessionId ? { "mcp-session-id": sessionId } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  if (!sessionId && res.headers.get("mcp-session-id")) sessionId = res.headers.get("mcp-session-id");
  const text = await res.text();
  const line = text.split("\n").find(l => l.startsWith("data:"));
  return JSON.parse(line ? line.slice(5).trim() : text);
}
const call = async (name, args) => {
  const r = await rpc("tools/call", { name, arguments: args });
  return (r.result?.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
};

await rpc("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "demo", version: "1" } });
await fetch(URL_MCP, { method: "POST", headers: { "Content-Type": "application/json",
  "Accept": "application/json, text/event-stream", "mcp-session-id": sessionId },
  body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });

await call("browser_navigate", { url: "https://the-internet.herokuapp.com/login" });
const snap = await call("browser_snapshot", {});

// Ambil ref dari accessibility tree (format baru memakai nama sebagai target)
const getRef = (label) => snap.match(new RegExp(`(?:textbox|button|link) "${label}"[^\\n]*?\\[ref=(e\\d+)\\]`))?.[1];
const userRef = getRef("Username"), passRef = getRef("Password"), btnRef = getRef('[^"]*Login');
console.log("Refs:", { userRef, passRef, btnRef });

console.log(await call("browser_type", { element: "Username field", target: userRef, text: "tomsmith" }));
console.log(await call("browser_type", { element: "Password field", target: passRef, text: "SuperSecretPassword!", submit: true }));
const after = await call("browser_snapshot", {});
console.log("\n===== HASIL SESUDAH LOGIN =====");
console.log(after.split("\n").slice(0, 25).join("\n"));
