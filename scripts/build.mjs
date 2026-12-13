import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import chalk from "chalk";

const args = process.argv.slice(2);
const isDev = args.includes("--dev");
const channel = args.find((arg) => arg.startsWith("--channel="))?.slice("--channel=".length);
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const releaseNotes = JSON.parse(fs.readFileSync("release-notes.json", "utf8"));
const name = "Abyssal Seal";
const version = channel ? pkg.version + "-" + channel : pkg.version;

if (releaseNotes.version !== pkg.version) {
    throw new Error("release-notes.json version must match package.json. Update release notes whenever you change the userscript version.");
}

const repository = "https://github.com/AliciaxxBC/Lucy-Lock-2";
const namespace = "https://github.com/AliciaxxBC/Abyssal-Seal";
const userscriptUrl = "https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js";
const bundleUrl = "https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js";

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");

function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function createUserscriptHeader(scriptVersion) {
    return [
        "// ==UserScript==",
        "// @name         Abyssal Seal",
        "// @namespace    " + namespace,
        "// @version      " + scriptVersion,
        "// @description  Self-restoring, keyholder-controlled padlock and remote appearance tools for Bondage Club.",
        "// @author       AliciaxxBC",
        "// @license      GPL-3.0-or-later",
        "// @icon64       data:image/svg+xml,<svg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg' fill='none' stroke='%238a5a1c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='4' y='11' width='16' height='10' rx='2' fill='%23d4a64a'/><path d='M8 11V7a4 4 0 0 1 8 0v4'/><circle cx='12' cy='16' r='1.2' fill='%238a5a1c'/></svg>",
        "// @homepageURL  " + repository,
        "// @supportURL   " + repository + "/issues",
        "// @updateURL    " + userscriptUrl,
        "// @downloadURL  " + userscriptUrl,
        "// @match        https://bondageprojects.elementfx.com/R*",
        "// @match        https://www.bondageprojects.elementfx.com/R*",
        "// @match        https://bondage-europe.com/R*",
        "// @match        https://www.bondage-europe.com/R*",
        "// @match        https://bondageprojects.com/R*",
        "// @match        https://www.bondageprojects.com/R*",
        "// @match        https://bondageeurope.com/R*",
        "// @match        https://www.bondageeurope.com/R*",
        "// @match        https://bondage-asia.com/club/R*",
        "// @match        https://www.bondage-asia.com/club/R*",
        "// @run-at       document-end",
        "// @inject-into  page",
        "// @grant        none",
        "// @noframes",
        "// ==/UserScript=="
    ].join("\n");
}

const downloadMarkdown = [
    "# Abyssal Seal — latest userscript",
    "",
    "**Latest version:** " + releaseNotes.version,
    "",
    "**Download / install:** [Abyssal Seal " + releaseNotes.version + " (.user.js)](" + userscriptUrl + ")",
    "",
    "**Runtime bundle:** [bundle.js](" + bundleUrl + ")",
    "",
    "**Repository:** [AliciaxxBC/Lucy-Lock-2](" + repository + ")",
    "",
    "The installable .user.js is a small loader, like Divine Padlock's loader. When Bondage Club opens, it fetches the compiled bundle.js from jsDelivr (served from this public GitHub repository), with a cache-busting query and retries for temporary network failures. The bundle is rebuilt and published to the repository root by the successful main-branch build.",
    "",
    "This keeps the installed userscript short and lets the game load the latest published runtime without reinstalling. It does require an internet connection and access to jsDelivr when Bondage Club loads. The build also creates a self-contained standalone userscript inside the Actions release artifact.",
    "",
    "## Changes in " + releaseNotes.version,
    ...releaseNotes.changes.map((change) => "- " + change),
    "",
    "## Release process",
    "",
    "For every release, increment package.json version and update release-notes.json. The build emits the compact loader, the separately hosted bundle, and a standalone fallback. The publish workflow updates the loader and bundle.js at the repository root.",
    ""
].join("\n");
fs.writeFileSync("DOWNLOAD.md", downloadMarkdown, "utf8");

try {
    await build({
        entryPoints: ["./src/index.ts"],
        bundle: true,
        sourcemap: true,
        minify: !isDev,
        plugins: [{
            name: "abyssal-seal-css-namespace",
            setup(build) {
                // The original Divine Padlock fork used the global `up-*` class prefix.
                // Rewrite every TS source string at build time, preserving the UI exactly
                // while ensuring the generated runtime owns an independent CSS namespace.
                const sourceRoot = path.resolve("src") + path.sep;
                build.onLoad({ filter: /\.ts$/ }, async (args) => {
                    if (!args.path.startsWith(sourceRoot)) return null;
                    return {
                        contents: fs.readFileSync(args.path, "utf8").replaceAll("up-", "as-"),
                        loader: "ts"
                    };
                });
            }
        }],
        keepNames: true,
        outfile: "./dist/bundle.js",
        loader: { ".ts": "ts", ".css": "text", ".png": "dataurl", ".svg": "dataurl", ".ttf": "dataurl" },
        platform: "browser",
        format: "iife",
        target: "es2022",
        tsconfig: "./tsconfig.json",
        legalComments: "none",
        define: { IS_DEV: JSON.stringify(isDev), __MOD_VERSION__: JSON.stringify(version) },
        banner: {
            js: "// " + name + " v" + version + " — GPL-3.0-or-later\n" +
                "if (typeof window.ImportBondageCollege !== \"function\") {\n" +
                "  alert(\"Bondage Club not detected! Please only load this while Bondage Club is open.\");\n" +
                "  throw \"Dependency not met\";\n" +
                "}"
        }
    });

    const bundle = fs.readFileSync("./dist/bundle.js", "utf8");
    const header = createUserscriptHeader(version);
    const standalone = header + "\n\n" + bundle + "\n";
    fs.writeFileSync("./dist/abyssal-seal-standalone.user.js", standalone, "utf8");

    const loader = [
        "(() => {",
        "  'use strict';",
        "  const bundleUrl = " + JSON.stringify(bundleUrl) + ";",
        "  const load = (attempt) => {",
        "    const script = document.createElement('script');",
        "    script.crossOrigin = 'anonymous';",
        "    script.src = bundleUrl + '?' + Date.now();",
        "    script.onerror = () => {",
        "      script.remove();",
        "      if (attempt < 5) setTimeout(() => load(attempt + 1), attempt * 3000);",
        "      else console.error('[Abyssal Seal] Could not load bundle.js after 5 attempts.');",
        "    };",
        "    document.head.appendChild(script);",
        "  };",
        "  load(1);",
        "})();"
    ].join("\n");
    fs.writeFileSync("./dist/abyssal-seal.user.js", header + "\n\n" + loader + "\n", "utf8");
} catch (error) {
    console.error(error);
    process.exit(1);
}

console.log(chalk.green("Build completed:\n"));
for (const file of fs.readdirSync("dist", { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const filePath = path.join(file.parentPath, file.name);
    const { size } = fs.statSync(filePath);
    console.log(chalk.magenta("+") + " " + chalk.yellow(filePath) + " " + chalk.cyan(formatSize(size)));
}
console.log(chalk.grey(isDev ? "\nDevelopment build" : "\nProduction loader and runtime build"));
