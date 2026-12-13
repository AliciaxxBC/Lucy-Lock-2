/** Verifies the compact loader and smoke-tests the complete bundled mod. */
import fs from "node:fs";
import vm from "node:vm";
import chalk from "chalk";

const packageData = JSON.parse(fs.readFileSync("package.json", "utf8"));
const loaderCode = fs.readFileSync("dist/abyssal-seal.user.js", "utf8");
const standaloneCode = fs.readFileSync("dist/abyssal-seal-standalone.user.js", "utf8");
const bundleCode = fs.readFileSync("dist/bundle.js", "utf8");
const errors = [];
const noop = () => undefined;
const endMarker = "// ==/UserScript==";
const headerEnd = loaderCode.indexOf(endMarker);

if (!loaderCode.startsWith("// ==UserScript==") || headerEnd < 0) {
    errors.push("userscript metadata header is missing or malformed");
}
const header = headerEnd >= 0 ? loaderCode.slice(0, headerEnd + endMarker.length) : "";
const requiredHeader = [
    "// @name         Abyssal Seal",
    "// @namespace    https://github.com/AliciaxxBC/Abyssal-Seal",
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
if (header.includes("@require")) errors.push("loader must not depend on a userscript @require directive");
if (Buffer.byteLength(loaderCode, "utf8") > 5_000) errors.push("loader is unexpectedly large");
if (!loaderCode.includes("https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js")) errors.push("loader bundle URL is missing");
if (!loaderCode.includes("attempt < 5")) errors.push("loader retry logic is missing");
if (!standaloneCode.includes("Bondage Club not detected!")) errors.push("standalone runtime guard is missing");
if (!standaloneCode.includes(bundleCode.trim())) errors.push("standalone fallback does not contain the generated bundle");

const requiredIdentity = [
    "ABYSSAL_SEAL",
    "AbyssalSealLock",
    "AbyssalSeal",
    "AbyssalSealPacket",
    "abyssalSeal:syncStorage",
    "InspectAbyssalSeal",
    "AbyssalSealStrictRemote",
    "abyssal-seal-sdk-styles",
    "as-"
];
for (const item of requiredIdentity) if (!bundleCode.includes(item)) errors.push("runtime bundle is missing isolated identifier: " + item);
for (const item of ["ULTIMATE_PADLOCK", "UltimatePadlockStrict", "up-"]) {
    if (bundleCode.includes(item)) errors.push("runtime bundle still contains shared Divine Padlock identifier: " + item);
}

const integrationSource = fs.readFileSync("src/features/padlock/integration.ts", "utf8");
const inspectSource = fs.readFileSync("src/features/padlock/inspect.ts", "utf8");
const antiCheatSource = fs.readFileSync("src/features/padlock/antiCheat.ts", "utf8");
const markerSource = fs.readFileSync("src/features/padlock/marker.ts", "utf8");
const registrySource = fs.readFileSync("src/features/padlock/registry.ts", "utf8");
const enforcementSource = fs.readFileSync("src/features/padlock/enforcement.ts", "utf8");
const lockItemSource = fs.readFileSync("src/features/padlock/lockItem.ts", "utf8");
const startupSource = fs.readFileSync("src/features/padlock/index.ts", "utf8");
const remoteDraftSource = fs.readFileSync("src/features/remoteControl/padlockChanges.ts", "utf8");
const remoteUndoSource = fs.readFileSync("src/features/remoteControl/undo.ts", "utf8");
const lockIdentitySource = fs.readFileSync("src/features/remoteControl/lockIdentity.ts", "utf8");

if (/Player\.CanChangeOwnClothes\s*=/.test(integrationSource)) errors.push("Abyssal source directly replaces Player.CanChangeOwnClothes");
if (/socket\.emit\s*=/.test(antiCheatSource)) errors.push("Abyssal source directly replaces ServerSocket.emit");
if (!integrationSource.includes('hookOptional("Player.CanChangeOwnClothes"')) errors.push("shared wardrobe method is not installed through ModSDK");
if (!integrationSource.includes('hook("DialogCanUnlock", HookPriority.TOP')) errors.push("Abyssal lock permission does not take precedence on its own marked item");
if (!integrationSource.includes('hook("DialogCanInspectLock", HookPriority.TOP')) errors.push("Abyssal inspect decision can be overridden by a foreign lock handler");
if (!inspectSource.includes('hook("DialogExtendItem", HookPriority.TOP')) errors.push("Abyssal item-menu inspect routing is not first for its own marker");
if (!inspectSource.includes('hookOptional(`InventoryItemMisc${lock}Draw`, HookPriority.TOP')) errors.push("Abyssal base-lock inspect routing can be captured by a foreign addon");
if (!antiCheatSource.includes('hookOptional("ServerSocket.emit"')) errors.push("socket guard is not installed through ModSDK");
if (!antiCheatSource.includes("immersionCheckboxGuards = new WeakMap")) errors.push("shared ShowUngarbledMessages wrapper registry is missing");
if (!antiCheatSource.includes("refreshUngarbledSettingGuard();")) errors.push("shared preference wrapper is not refreshed after addon redefinitions");
if (integrationSource.includes("markRemoteLocks") || integrationSource.includes("markAllRemoteLocks")) errors.push("remote sync still infers Abyssal ownership from slot/item name");
if (!markerSource.includes("property.UltimatePadlock !== true")) errors.push("Divine marker precedence is missing");
if (!markerSource.includes("return !!item && isMarked(item) && hasBaseLock(item);")) errors.push("Abyssal lock predicate is not marker-only");
if (registrySource.includes("getPadlockSettings(target, groupOf(item))?.item.name === item.Asset.Name")) errors.push("old base-lock plus slot/name ownership fallback remains");
if (enforcementSource.includes("mark(current)")) errors.push("watchdog can still promote an unmarked item to an Abyssal lock");
if (!lockItemSource.includes("isForeignLockedItem(item)")) errors.push("base-lock reconciliation can still change a foreign item");
if (!markerSource.includes("isForeignSavedItem")) errors.push("saved foreign lock identity is not detected");
if (!startupSource.includes("isForeignLockedItem(current)") || !startupSource.includes("isForeignSavedItem(savedEntry?.item)")) errors.push("startup reconciliation can still claim a foreign locked item or saved snapshot");
if (!enforcementSource.includes("nonForeignPadlockGroups(Player).filter")) errors.push("remote wardrobe guard does not exclude foreign locks");
if (!remoteDraftSource.includes("!isMarked(item) || !hasBaseLock(item)")) errors.push("remote draft does not validate the Abyssal item marker");
if (!remoteUndoSource.includes("remoteLockIdentity") || !lockIdentitySource.includes("property.LockMemberNumber ?? null") || !lockIdentitySource.includes("addonMarkers")) errors.push("remote undo does not compare addon lock identity");

const downloadDoc = fs.readFileSync("DOWNLOAD.md", "utf8");
if (!downloadDoc.includes("Latest version:** " + packageData.version)) errors.push("DOWNLOAD.md version does not match package.json");
if (!downloadDoc.includes("jsDelivr")) errors.push("DOWNLOAD.md does not explain the hosted runtime bundle");

const injectedScripts = [];
const pendingTimers = [];
const loaderErrors = [];
const loaderSandbox = {
    Date: { now: () => 12345 },
    console: { error: (...args) => loaderErrors.push(args.join(" ")) },
    setTimeout: (callback, delay) => pendingTimers.push({ callback, delay }),
    document: {
        head: { appendChild: (script) => injectedScripts.push(script) },
        createElement: (tag) => ({ tag, remove() { this.removed = true; } })
    }
};

try {
    const loaderBody = headerEnd >= 0 ? loaderCode.slice(headerEnd + endMarker.length) : loaderCode;
    vm.runInNewContext(loaderBody, loaderSandbox, { filename: "abyssal-seal.user.js" });
    if (injectedScripts.length !== 1) errors.push("loader did not inject exactly one initial script");
    if (injectedScripts[0]?.src !== "https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js?12345") {
        errors.push("loader did not request the cache-busted runtime bundle URL");
    }
    if (injectedScripts[0]?.crossOrigin !== "anonymous") errors.push("loader did not set anonymous cross-origin mode");

    for (let attempt = 1; attempt <= 5; attempt++) {
        injectedScripts.at(-1)?.onerror?.();
        if (attempt < 5) {
            const timer = pendingTimers.shift();
            if (!timer || timer.delay !== attempt * 3000) errors.push("loader retry delay is incorrect for attempt " + attempt);
            timer?.callback();
        }
    }
    if (injectedScripts.length !== 5) errors.push("loader did not stop after five total attempts");
    if (!injectedScripts.at(-1)?.removed) errors.push("loader did not remove the failed script element");
    if (loaderErrors.length !== 1 || !loaderErrors[0].includes("after 5 attempts")) {
        errors.push("loader did not report the final retry failure exactly once");
    }
} catch (error) {
    errors.push("loader test threw " + String(error?.message ?? error));
}

const runtimeSandbox = {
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
runtimeSandbox.window = runtimeSandbox;
runtimeSandbox.globalThis = runtimeSandbox;

try {
    // Test the exact file fetched by the compact loader, not only the standalone fallback.
    vm.runInNewContext(bundleCode, runtimeSandbox, { filename: "bundle.js" });
    await new Promise((resolve) => setTimeout(resolve, 100));
} catch (error) {
    errors.push("runtime smoke test threw " + (error?.name ?? "error") + ": " + String(error?.message ?? error).slice(0, 300));
}

const mods = runtimeSandbox.bcModSdk?.getModsInfo?.() ?? [];
const abyssalEntries = mods.filter((mod) => mod.name === "Abyssal Seal");
if (abyssalEntries.length !== 1) {
    errors.push("runtime bundle must register exactly one Abyssal Seal entry with the Mod SDK (registered: " + JSON.stringify(mods) + ")");
}
if (mods.some((mod) => mod.name === "Divine Padlock" || mod.name === "Ultimate Padlock")) {
    errors.push("runtime bundle registered under a legacy or upstream mod name (registered: " + JSON.stringify(mods) + ")");
}

if (errors.length > 0) {
    console.error(chalk.red("Userscript smoke test failed:"));
    for (const error of errors) console.error(chalk.red("  - " + error));
    process.exit(1);
}
console.log(chalk.green("Userscript smoke test passed: compact loader injects/retries correctly and the bundled mod registers with the Mod SDK."));
