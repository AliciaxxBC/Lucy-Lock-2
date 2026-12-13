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
const userscriptUrl = "https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js";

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
        "// @namespace    " + repository,
        "// @version      " + scriptVersion,
        "// @description  Self-restoring, keyholder-controlled padlock and remote appearance tools for Bondage Club.",
        "// @author       AliciaxxBC",
        "// @license      GPL-3.0-or-later",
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
    "**Repository:** [AliciaxxBC/Lucy-Lock-2](" + repository + ")",
    "",
    "This is the complete, compiled userscript. Its runtime and dependencies are bundled into the file; it does not use FUSAM, @require, or a remote code loader. Violentmonkey checks the update URL in the userscript header for future releases.",
    "",
    "## Changes in " + releaseNotes.version,
    ...releaseNotes.changes.map((change) => "- " + change),
    "",
    "## Release process",
    "",
    "For every script release, increment package.json version, update release-notes.json, then run pnpm build. The build refreshes this file and emits dist/abyssal-seal.user.js with the matching version in its userscript header.",
    ""
].join("\n");
fs.writeFileSync("DOWNLOAD.md", downloadMarkdown, "utf8");

try {
    await build({
        entryPoints: ["./src/index.ts"],
        bundle: true,
        sourcemap: true,
        minify: !isDev,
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
    const userscript = createUserscriptHeader(version) + "\n\n" + bundle + "\n";
    fs.writeFileSync("./dist/abyssal-seal.user.js", userscript, "utf8");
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
console.log(chalk.grey(isDev ? "\nDevelopment build" : "\nProduction userscript build"));
