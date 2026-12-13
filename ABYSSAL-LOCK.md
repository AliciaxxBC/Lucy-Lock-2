# Abyssal Lock — Abyssal Seal guide

**Mod:** Abyssal Seal  
**Userscript version documented:** 1.26.3  
**Game:** Bondage Club

Abyssal Seal adds a special padlock to Bondage Club. A wearer can allow other players to use it, choose who holds the key, configure how it opens, and enable additional local protections. The lock is designed to restore itself if it is removed without a valid unlock.

## 1. Install and open the settings

1. Install Violentmonkey in your browser.
2. Install the [Abyssal Seal userscript](https://raw.githubusercontent.com/AliciaxxBC/Lucy-Lock-2/main/abyssal-seal.user.js).
3. Reload the Bondage Club page and log in.
4. Open **Preferences → Extensions → Abyssal Seal**.
5. In the padlock access section, enable **Padlocks allowed** before another player tries to put one on you.

FUSAM is not required. The short userscript loader fetches the compiled Abyssal Seal runtime bundle from the repository when Bondage Club loads.

Abyssal Seal and Divine Padlock now have separate identifiers and can be installed together. Keep only one copy of Abyssal Seal enabled; an older Abyssal Seal loader should be replaced by the current one.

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

Abyssal Seal now uses its own userscript namespace, Mod SDK registration name, ExtensionSettings key, public player snapshot property, lock asset (`AbyssalSealLock`), item marker, permanent-strict marker, chat/sync packet names, screen names, profile button ID, command tags and `as-*` CSS classes. The base lock behavior still uses Bondage Club's built-in exclusive lock type; that is a game lock type, not a shared addon identity.

**Existing locks:** older Abyssal Seal releases reused Divine Padlock's asset, marker and storage identifiers. Those legacy locks cannot be safely distinguished from genuine Divine Padlocks when both addons are present. Do not auto-migrate them. Remove any old Abyssal Seal lock before using both addons together, then reapply it with the new Abyssal Seal asset. If a legacy lock is left worn, Divine Padlock may recognise it as its own because the old identity was shared. Genuine Divine Padlocks and their data are left untouched.

## Project links

- [Latest userscript and version history](DOWNLOAD.md)
- [Source repository](https://github.com/AliciaxxBC/Lucy-Lock-2)
- [Issue tracker](https://github.com/AliciaxxBC/Lucy-Lock-2/issues)
