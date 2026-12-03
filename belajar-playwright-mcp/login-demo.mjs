// Demo login the-internet.herokuapp.com — Playwright murni (tanpa server MCP)
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: false }); // buka browser, bisa dilihat
const page = await browser.newPage();

console.log("1. Buka halaman login...");
await page.goto('https://the-internet.herokuapp.com/login');

console.log("2. Isi username & password...");
await page.fill('#username', 'tomsmith');
await page.fill('#password', 'SuperSecretPassword!');

console.log("3. Klik tombol Login...");
await page.click('button[type="submit"]');

console.log("4. Tunggu redirect ke /secure...");
await page.waitForURL('**/secure');

const pesan = await page.locator('#flash').innerText();
console.log("Hasil:", pesan.trim());
console.log("URL sekarang:", page.url());

await page.screenshot({ path: 'hasil-login.png' });
console.log("Screenshot disimpan di hasil-login.png");

await browser.close();
