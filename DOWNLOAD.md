# Abyssal Seal — latest userscript

**Latest version:** 1.26.3

**Download / install:** [Abyssal Seal 1.26.3 (.user.js)](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js)

**Runtime bundle:** [bundle.js](https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js)

**Repository:** [AliciaxxBC/Lucy-Lock-2](https://github.com/AliciaxxBC/Lucy-Lock-2)

The installable .user.js is a small loader, like Divine Padlock's loader. When Bondage Club opens, it fetches the compiled bundle.js from jsDelivr (served from this public GitHub repository), with a cache-busting query and retries for temporary network failures. The bundle is rebuilt and published to the repository root by the successful main-branch build.

This keeps the installed userscript short and lets the game load the latest published runtime without reinstalling. It does require an internet connection and access to jsDelivr when Bondage Club loads. The build also creates a self-contained standalone userscript inside the Actions release artifact.

## Changes in 1.26.3
- Give Abyssal Seal its own lock asset, item marker, player snapshot, storage key and permanent-strict marker.
- Namespace all chat, sync, remote-control and consent messages so they cannot be consumed by Divine Padlock.
- Use separate Extensions settings identity, game screens, profile button, commands and CSS namespace.
- Keep the existing interface and features while allowing Divine Padlock and Abyssal Seal to coexist.
- Old Abyssal Seal locks must be removed and reapplied; existing Divine Padlocks are not migrated or modified.

## Release process

For every release, increment package.json version and update release-notes.json. The build emits the compact loader, the separately hosted bundle, and a standalone fallback. The publish workflow updates the loader and bundle.js at the repository root.
