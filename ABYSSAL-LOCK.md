# Abyssal Lock — Abyssal Seal guide

**Mod:** Abyssal Seal  
**Userscript version documented:** 1.26.4  
**Game:** Bondage Club

Abyssal Seal adds a special padlock to Bondage Club. A wearer can allow other players to use it, choose who holds the key, configure how it opens, and enable additional local protections. The lock is designed to restore itself if it is removed without a valid unlock.

## 1. Install and open the settings

1. Install Violentmonkey in your browser.
2. Install the [Abyssal Seal userscript](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js).
3. Reload the Bondage Club page and log in.
4. Open **Preferences → Extensions → Abyssal Seal**.
5. In the padlock access section, enable **Padlocks allowed** before another player tries to put one on you.

FUSAM is not required. The short userscript loader fetches the compiled Abyssal Seal runtime bundle from the repository when Bondage Club loads.

Abyssal Seal and Divine Padlock have separate identifiers and can be installed together. Keep only one copy of Abyssal Seal enabled. Update the existing Abyssal Seal userscript to the latest version; Divine Padlock does not need to be removed.

## 2. Put on an Abyssal Seal

The lock is selected through Bondage Club's normal item-lock interface:

1. Equip an item that supports locking.
2. Open that item's lock menu.
3. Choose **Abyssal Seal**.
4. Complete the available setup options and confirm.

A keyholder can configure the lock on another player when that wearer's settings and Bondage Club item permissions allow it. The wearer can also apply the lock to themselves.

### Self-placed lock setup

A self-placed Abyssal Seal has a **5-minute setup period**. During that period, the wearer can configure or remove their own lock. After the period ends, the wearer cannot unlock their own self-placed lock through the normal self-key path.

## 3. Configure unlocking

The padlock editor provides several options. Availability depends on the selected base lock and the wearer's permissions.

- **Combination:** use a password or a six-digit PIN. Strict mode requires a longer password and does not allow PINs.
- **Timer:** set when the padlock can open automatically. The end time can optionally be hidden from the wearer.
- **Keyholder roles:** choose which Bondage Club relationship roles have the key, such as friend, whitelist, family, lover, owner or mistress, depending on the selected lock.
- **Member numbers:** grant the key to specific players when the selected base lock supports member-number keys.
- **Single key:** limit unlocking to the person who placed the padlock and the wearer's owner as a safety. Some players must request the wearer's consent before a single key is enabled.
- **Penalty:** add time for supported failed escape attempts, blocked cheat attempts or incorrect combinations while a timer is active.
- **Note:** write a message that can be shown when another player inspects the lock.

## 4. Protection and strict mode

The editor includes protection options that can block supported escape commands, buttons from other addons and selected appearance changes. Strict mode applies stronger restrictions, requires a longer password, and restores the lock after a safeword attempt.

Abyssal Seal does **not** replace or modify Bondage Club's own safeword implementation. Strict mode reacts to the resulting item/lock state in the browser.

The wearer can configure their own settings unless a setting is locked by the padlock owner or strict-mode rules. Some options become unavailable while a relevant lock is being worn.

## 5. Profiles, logs and remote wardrobe

- **Profiles and sync:** save a padlock configuration and copy settings to other padlocks.
- **Event log:** inspect recorded lock, unlock, configuration and supported blocked-attempt events.
- **Keyholder alerts:** a player who placed a padlock may receive a notice if it disappears without a matching unlock record, with a relock action where supported.
- **Remote wardrobe:** allowed players can use /asealremote <member number> to request remote appearance control from another room.
- **Commands:** `/abyssal <member number or name>` applies Abyssal Seals to every free lockable item; `/asealstrict <member number> on|off|lock|unlock|permanent|unpermanent` manages strict mode; `/asealremote <member number>` requests remote appearance control; `/help abyssal` lists Abyssal Seal commands.

Remote requests, padlock configuration updates, combination verification and consent prompts use Bondage Club's addon messaging. The relevant players need a compatible Abyssal Seal installation running for these cross-player features to work.

## 6. Known limitations and troubleshooting

- **Browser-side protection only:** Abyssal Seal runs in the wearer's browser. It is not server-enforced and cannot promise protection against every possible console edit, browser modification, game update or third-party addon.
- **Both players need the mod for remote operations:** if a keyholder's request, update, combination check or consent prompt times out, check that both players have Abyssal Seal enabled and are using compatible versions.
- **Keep the script enabled:** turning off or removing the userscript while wearing a lock can prevent local restoration and messaging. Keyholder alerts may report that the mod stopped responding, but they cannot force a browser to run it.
- **Game updates can break hooks:** Bondage Club updates may rename or change game functions. If the addon stops loading after a game update, check the repository's issues and release notes before relying on the lock.
- **Avoid duplicate installs:** run only one copy of Abyssal Seal. Divine Padlock can remain enabled alongside it.
- **Extension settings missing:** confirm that the current page is on a supported Bondage Club domain, Violentmonkey shows Abyssal Seal as enabled, and the page was reloaded after installation. On Chromium browsers, ensure the browser's userscript permission is enabled.
- **In-game verification:** automated type checks and smoke tests can verify the built script and Mod SDK registration, but they cannot simulate all Bondage Club menus, other players, or real lock/unlock flows. Test with consenting accounts before relying on a configuration.

## 7. Compatibility identifiers

Abyssal Seal has its own userscript namespace, Mod SDK registration name, ExtensionSettings key (`ABYSSAL_SEAL`), player snapshot property (`Character.AbyssalSeal`), lock asset (`AbyssalSealLock`), item marker (`Property.AbyssalSeal`), permanent-strict marker, chat/sync packet names, screen names, profile button ID, commands and `as-*` CSS classes. The addon still converts its custom asset to Bondage Club's built-in `ExclusivePadlock` base-lock type. That base type is shared by other custom padlocks, so it is **never used by Abyssal Seal as proof of ownership**. The explicit item marker is required.

A Divine marker (`Property.UltimatePadlock`) always takes precedence. Even if an older buggy client left both marker flags on one item, Abyssal Seal treats it as Divine/foreign and will not inspect, unlock, relock, restore, time-expire or protect it. Foreign markers in persisted item snapshots are also discarded before startup restore, timer expiry and watchdog recovery. The shared BC `ShowUngarbledMessages` preference is wrapped as a chain: Abyssal Seal refreshes its wrapper if Divine Padlock or WCE redefines the entry, and forwards later assignments to the previous setter.

**Existing locks:** locks created by the isolated 1.26.3 release with the `AbyssalSeal` marker remain compatible. Locks from releases before the identifier split used the shared `UltimatePadlock` marker/asset and cannot be distinguished safely from genuine Divine Padlocks. They are deliberately not auto-migrated. If an old mixed/foreign marker is found in a saved Abyssal entry, that entry is discarded rather than restored; the item itself is left untouched. If you know an item is one of those old Abyssal locks, remove it manually and apply the new **Abyssal Seal** asset again. Genuine Divine Padlocks and their data are not changed.

## 8. Coexistence verification checklist

Use consenting test accounts and ordinary, non-sensitive items in a private room. Keep screenshots of the item menus and any console errors.

1. **Abyssal Seal alone:** disable Divine Padlock. Apply an Abyssal Seal, inspect its settings, test a permitted unlock, a blocked removal, its timer and a relog. Confirm the lock remains identified as Abyssal after reconnecting.
2. **Divine Padlock alone:** disable Abyssal Seal. Apply a Divine Padlock, inspect it and exercise its own unlock/removal behavior. Confirm its appearance and saved settings are unchanged.
3. **Both, Divine loads first:** enable Divine Padlock first and Abyssal Seal second, then reload the game. Put each lock on a different item group. Inspect and unlock each using its own controls. Confirm neither addon changes the other's item.
4. **Both, Abyssal loads first:** reverse the userscript load order, reload, and repeat the same checks. This checks that the two ModSDK handlers chain regardless of registration order.
5. **One wearer, two items:** with both enabled, wear a Divine Padlock on one item and an Abyssal Seal on another at the same time. Test each keyholder, inspect page, timer, remote wardrobe update/Undo, outfit restrictions and removal separately. A foreign lock must pass through unchanged.
6. **Relog and room re-entry:** keep both locks worn, leave and rejoin, then fully reload the browser page. Confirm both markers and settings return, each lock is still shown under its own name, and no relock/timer/unlock action from one addon changes the other.

After each step, check the browser console for `Abyssal Seal`, `Divine Padlock`, ModSDK hook, asset registration, and socket errors. If one item changes unexpectedly, record its group, asset name, `LockedBy`, `LockMemberNumber`, `AbyssalSeal` and `UltimatePadlock` properties (do not post private account data).

**What automated tests can prove:** the build checks the explicit marker predicate, marker precedence, remote undo lock identity, packet namespaces and that the Abyssal shared-function handlers use ModSDK hooks. They cannot run two userscripts inside a real Bondage Club client, test a multiplayer room, or perform a relog. Those live steps must be completed in-game.

## Project links

- [Latest userscript and version history](DOWNLOAD.md)
- [Source repository](https://github.com/AliciaxxBC/Lucy-Lock-2)
- [Issue tracker](https://github.com/AliciaxxBC/Lucy-Lock-2/issues)
