# Abyssal Seal — latest userscript

**Latest version:** 1.26.1

**Download / install:** [Abyssal Seal 1.26.1 (.user.js)](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js)

**Initial-build status:** The first compiled userscript has not been published yet. Run **Actions → Build and deploy → Run workflow** on the `main` branch. After the run succeeds, this download link will resolve and Violentmonkey can install/update from it.

**Repository:** [AliciaxxBC/Lucy-Lock-2](https://github.com/AliciaxxBC/Lucy-Lock-2)

The release build emits a single complete userscript with the runtime and dependencies bundled into the file. It does not use FUSAM, @require, or a remote code loader. The build workflow publishes the file to the repository root, uploads an Actions artifact, and publishes the dist folder through Pages. Violentmonkey checks the raw-file update URL in the userscript header for future releases.

## Changes in 1.26.1

- Added a complete, self-contained Violentmonkey/Tampermonkey userscript; FUSAM is not required.
- Added a standard userscript header with Bondage Club domain matches, page injection, and automatic update/download URLs.
- Added a versioned download note and a separate Abyssal Lock usage guide.
- Retained the existing lock storage key, item asset identifier, network protocol, and gameplay handlers.
- Disabled the original upstream anonymous usage-count telemetry.

## Release process

For every script release, increment package.json's version, update release-notes.json, then run pnpm build. The build refreshes this file and emits dist/abyssal-seal.user.js with the matching version in its userscript header.
