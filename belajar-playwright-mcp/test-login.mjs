import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const transport = new StreamableHTTPClientTransport(new URL("http://localhost:8931/mcp"));
const client = new Client({ name: "demo-login", version: "1.0.0" });
await client.connect(transport);

const call = async (tool, args) => {
  const res = await client.callTool({ name: tool, arguments: args });
  const text = (res.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
  console.log(`\n=== ${tool} ===\n${text.slice(0, 1200)}`);
  return text;
};

await call("browser_navigate", { url: "https://the-internet.herokuapp.com/login" });
await call("browser_snapshot", {});
