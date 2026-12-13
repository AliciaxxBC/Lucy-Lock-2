# Abyssal Seal — latest userscript

**Latest version:** 1.26.4

**Download / install:** [Abyssal Seal 1.26.4 (.user.js)](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js)

**Runtime bundle:** [bundle.js](https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js)

**Repository:** [AliciaxxBC/Lucy-Lock-2](https://github.com/AliciaxxBC/Lucy-Lock-2)

The installable .user.js is a small loader, like Divine Padlock's loader. When Bondage Club opens, it fetches the compiled bundle.js from jsDelivr (served from this public GitHub repository), with a cache-busting query and retries for temporary network failures. The bundle is rebuilt and published to the repository root by the successful main-branch build.

This keeps the installed userscript short and lets the game load the latest published runtime without reinstalling. It does require an internet connection and access to jsDelivr when Bondage Club loads. The build also creates a self-contained standalone userscript inside the Actions release artifact.

## Changes in 1.26.4
- Abyssal Seal recognises its own locks only by its explicit AbyssalSeal item marker; matching a slot, item name or BC base-lock type is no longer enough.
- Never claim or restore items carrying Divine Padlock's UltimatePadlock marker, including mixed legacy markers.
- Remove unsafe remote-sync marker inference and validate pending remote locks and remote editor drafts against the explicit marker.
- Protect timer expiry, watchdog recovery, outfit guards, strict checks and keyholder actions from foreign locks.
- Route Player.CanChangeOwnClothes and ServerSocket.emit interception through ModSDK hooks so Abyssal handlers chain with other addons in either load order.
- Remote wardrobe Undo now distinguishes addon lock markers and lock owners even when both use the same BC base-lock type; the UI is unchanged.
- Compose and refresh the shared ShowUngarbledMessages preference guard so Divine Padlock, Abyssal Seal and later WCE updates do not overwrite one another.
- Discard legacy or mixed foreign markers in saved item snapshots before startup restore, timer expiry or watchdog recovery.
- Give Abyssal-owned unlock, inspect and icon decisions priority on explicitly marked Abyssal items; foreign items continue through the normal hook chain.

## Release process

For every release, increment package.json version and update release-notes.json. The build emits the compact loader, the separately hosted bundle, and a standalone fallback. The publish workflow updates the loader and bundle.js at the repository root.
