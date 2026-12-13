# Abyssal Seal

A [Bondage Club](https://www.bondage-europe.com/) mod that adds the **Abyssal Seal**: a self-restoring padlock controlled by its keyholders, with timers, combinations, keyholder roles, protection options and remote appearance tools.

## Install with Violentmonkey (no FUSAM)

1. Install the [Violentmonkey browser extension](https://violentmonkey.github.io/).
2. Open the [Abyssal Seal userscript](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js).
3. Confirm **Install** in Violentmonkey.
4. Reload Bondage Club and log in.
5. Open **Preferences → Extensions → Abyssal Seal**.

The installed .user.js is a small loader, similar to Divine Padlock's. When Bondage Club opens, it fetches the latest compiled bundle.js from jsDelivr, which serves the file from this public GitHub repository. The loader retries temporary network failures and uses a cache-busting URL. You install the loader once; new published runtime builds are picked up the next time Bondage Club loads.

This arrangement requires an internet connection and access to jsDelivr while Bondage Club is loading. It does not use FUSAM or a userscript @require directive.

**Download and version notes:** [DOWNLOAD.md](DOWNLOAD.md)

**How to use the lock:** [ABYSSAL-LOCK.md](ABYSSAL-LOCK.md)

## Supported Bondage Club pages

- bondageprojects.elementfx.com/R…
- bondage-europe.com/R…
- bondageprojects.com/R…
- bondageeurope.com/R…
- bondage-asia.com/club/R…

The userscript header includes both the apex and www variants of these hosts.

## Features

- **Abyssal Seal padlock:** choose it from an item's lock list. It restores itself if removed without a valid unlock.
- **Unlock options:** password or 6-digit PIN, scheduled timer, role-based keyholders, specific member numbers, and configurable penalties.
- **Single key:** restrict unlocking to the person who placed the lock and the wearer's owner as a safety; consent rules apply where configured.
- **Self-bondage setup:** a self-placed lock has a 5-minute setup period before self-unlocking is disabled.
- **Strict mode:** adds stronger local protections, requires longer passwords, and restores the lock after a safeword attempt. Bondage Club's safeword itself is not modified.
- **Protection controls:** blocks supported escape/cheat commands and buttons, and can guard outfit changes and selected other mod features.
- **Profiles and sync:** save padlock configurations and apply them to multiple padlocks.
- **Event log and keyholder alerts:** records lock changes and blocked attempts, and can notify keyholders when a lock unexpectedly disappears.
- **Remote wardrobe:** /asealremote <member number> lets an allowed player request remote appearance control from another room.

Settings: **Preferences → Extensions → Abyssal Seal**. Padlocks are disabled for other players until the wearer allows them in their settings.

## Important limitations

Abyssal Seal runs in the wearer's browser. It is not a server-enforced security boundary and cannot guarantee that every possible browser modification, game update or third-party addon is blocked. The wearer should keep the userscript enabled while using the lock. Remote lock requests and keyholder interactions require a compatible Abyssal Seal installation on the involved players' browsers.

Run only one copy of Abyssal Seal. Divine Padlock can be installed alongside it in either load order. Abyssal Seal now recognises only the explicit `AbyssalSeal` item marker; a shared Bondage Club base-lock type or matching garment/slot is never enough. `UltimatePadlock` (Divine's marker) takes precedence even if an old build left both flags on an item.\n\nAbyssal locks made with the isolated 1.26.3+ asset/marker remain compatible. Locks from earlier releases reused Divine's asset and marker and cannot be auto-migrated safely; remove and reapply those legacy Abyssal locks manually. Genuine Divine Padlocks and their data are left untouched.\n\nSee [ABYSSAL-LOCK.md](ABYSSAL-LOCK.md) for the side-by-side, load-order, two-lock and relog test checklist.

## Development

    pnpm install
    pnpm dev
    pnpm check

The build produces:
- dist/abyssal-seal.user.js: the small userscript loader.
- dist/bundle.js: the compiled runtime that the loader fetches.
- dist/abyssal-seal-standalone.user.js: a self-contained fallback for offline/manual distribution.

The build also refreshes DOWNLOAD.md from package.json and release-notes.json.

## License

GPL-3.0-or-later. See LICENSE and NOTICE.
