# Abyssal Seal — latest userscript

**Latest version:** 1.26.2

**Download / install:** [Abyssal Seal 1.26.2 (.user.js)](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js)

**Runtime bundle:** [bundle.js](https://cdn.jsdelivr.net/gh/AliciaxxBC/Lucy-Lock-2@main/bundle.js)

**Repository:** [AliciaxxBC/Lucy-Lock-2](https://github.com/AliciaxxBC/Lucy-Lock-2)

The installable .user.js is a small loader, like Divine Padlock's loader. When Bondage Club opens, it fetches the compiled bundle.js from jsDelivr (served from this public GitHub repository), with a cache-busting query and retries for temporary network failures. The bundle is rebuilt and published to the repository root by the successful main-branch build.

This keeps the installed userscript short and lets the game load the latest published runtime without reinstalling. It does require an internet connection and access to jsDelivr when Bondage Club loads. The build also creates a self-contained standalone userscript inside the Actions release artifact.

## Changes in 1.26.2
- Replaced the large installed userscript with a compact loader that fetches the latest runtime bundle.
- Publish bundle.js to the repository root and serve it through jsDelivr, with cache-busting and automatic retry.
- Keep a self-contained userscript build in the release artifact as an alternative.

## Release process

For every release, increment package.json version and update release-notes.json. The build emits the compact loader, the separately hosted bundle, and a standalone fallback. The publish workflow updates the loader and bundle.js at the repository root.
