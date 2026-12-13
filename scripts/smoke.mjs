/** Runs the generated standalone userscript in a fake BC page. */
import fs from "node:fs";
import vm from "node:vm";
import chalk from "chalk";

const packageData = JSON.parse(fs.readFileSync("package.json", "utf8"));
const code = fs.readFileSync("dist/abyssal-seal.user.js", "utf8");
const errors = [];
const noop = () => undefined;

const endMarker = "// ==/UserScript==";
const headerEnd = code.indexOf(endMarker);
if (!code.startsWith("// ==UserScript==") || headerEnd < 0) errors.push("userscript metadata header is missing or malformed");
const header = headerEnd >= 0 ? code.slice(0, headerEnd + endMarker.length) : "";
const requiredHeader = [
    "// @name         Abyssal Seal",
    "// @version      " + packageData.version,
    "// @run-at       document-end",
    "// @inject-into  page",
    "// @grant        none",
    "// @match        https://bondageprojects.com/R*",
    "// @match        https://bondage-europe.com/R*",
    "// @match        https://bondage-asia.com/club/R*",
    "// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js",
    "// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js"
];
for (const item of requiredHeader) if (!header.includes(item)) errors.push("userscript header is missing: " + item);
if (header.includes("@require")) errors.push("standalone userscript must not use @require");
if (!code.includes("Bondage Club not detected!")) errors.push("bundled runtime guard is missing");

const downloadDoc = fs.readFileSync("DOWNLOAD.md", "utf8");
if (!downloadDoc.includes("Latest version:** " + packageData.version)) errors.push("DOWNLOAD.md version does not match package.json");

const sandbox = {
    console: { log: noop, info: noop, debug: noop, warn: noop, error: (...args) => errors.push(args.map(String).join(" ")) },
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    TextEncoder, TextDecoder, URL, URLSearchParams, crypto, atob, btoa, structuredClone,
    alert: (message) => errors.push("alert: " + message),
    performance: { now: () => 0 },
    ImportBondageCollege: noop,
    GameVersion: "R134",
    GameKeyDown: noop,
    ChatRoomRegisterMessageHandler: noop,
    ServerAccountBeep: noop,
    ServerSend: noop,
    CommonGetFontName: () => "Arial",
    ServerIsLoggedInAsync: () => new Promise(noop),
    document: { head: { appendChild: noop }, createElement: () => ({ style: {}, setAttribute: noop, append: noop }) }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;

try {
    const executable = headerEnd >= 0 ? code.slice(headerEnd + endMarker.length) : code;
    vm.runInNewContext(executable, sandbox, { filename: "abyssal-seal.user.js" });
    await new Promise((resolve) => setTimeout(resolve, 100));
} catch (error) {
    errors.push("uncaught " + (error?.name ?? "error") + ": " + String(error?.message ?? error).slice(0, 300));
}

const mods = sandbox.bcModSdk?.getModsInfo?.() ?? [];
if (!mods.some((mod) => mod.name === "Abyssal Seal")) errors.push("mod not registered (registered: " + JSON.stringify(mods) + ")");

if (errors.length > 0) {
    console.error(chalk.red("Userscript smoke test failed:"));
    for (const error of errors) console.error(chalk.red("  - " + error));
    process.exit(1);
}
console.log(chalk.green("Userscript smoke test passed: metadata is present and the bundled mod registers with the Mod SDK."));
