import { describe, expect, it } from "vitest";
import { MOD_KEY, MOD_NAME, PADLOCK_ASSET_NAME, INSPECT_SCREEN_NAME, STRICT_REMOTE_SCREEN_NAME, STRICT_MARK_KEY } from "@/config";
import { isForeignLockedItem, isForeignSavedItem, isMarked, mark, unmark } from "@/features/padlock/marker";
import { isAbyssalSealLock } from "@/features/padlock/registry";
import { BaseLock } from "@/core/roles";
import { remoteLockIdentity } from "@/features/remoteControl/lockIdentity";

describe("Abyssal Seal identity isolation", () => {
    it("uses identifiers that do not overlap Divine Padlock", () => {
        expect(MOD_NAME).toBe("Abyssal Seal");
        expect(MOD_KEY).toBe("ABYSSAL_SEAL");
        expect(PADLOCK_ASSET_NAME).toBe("AbyssalSealLock");
        expect(PADLOCK_ASSET_NAME).not.toBe("UltimatePadlock");
        expect(INSPECT_SCREEN_NAME).toBe("InspectAbyssalSeal");
        expect(STRICT_REMOTE_SCREEN_NAME).toBe("AbyssalSealStrictRemote");
        expect(STRICT_MARK_KEY).toBe("AbyssalSealStrict");
    });

    it("recognizes only its own item marker and preserves the Divine marker", () => {
        const divineItem = { Property: { UltimatePadlock: true } } as unknown as Item;
        const abyssalItem = { Property: {} } as unknown as Item;

        expect(isMarked(divineItem)).toBe(false);
        mark(divineItem);
        expect((divineItem.Property as unknown as Record<string, unknown>)?.AbyssalSeal).toBeUndefined();
        mark(abyssalItem);
        expect(isMarked(abyssalItem)).toBe(true);
        expect((abyssalItem.Property as unknown as Record<string, unknown>)?.AbyssalSeal).toBe(true);
        expect((abyssalItem.Property as unknown as Record<string, unknown>)?.UltimatePadlock).toBeUndefined();

        unmark(abyssalItem);
        expect(isMarked(abyssalItem)).toBe(false);
        expect((divineItem.Property as unknown as Record<string, unknown>)?.UltimatePadlock).toBe(true);
    });

    it("never identifies another base-locked item by matching slot or garment name", () => {
        const divineItem = {
            Asset: { Name: "LeatherCuffs", Group: { Name: "ItemArms" } },
            Property: { LockedBy: BaseLock.EXCLUSIVE, UltimatePadlock: true }
        } as unknown as Item;
        const unmarkedBaseLock = {
            Asset: { Name: "LeatherCuffs", Group: { Name: "ItemArms" } },
            Property: { LockedBy: BaseLock.EXCLUSIVE }
        } as unknown as Item;
        const abyssalItem = {
            Asset: { Name: "LeatherCuffs", Group: { Name: "ItemArms" } },
            Property: { LockedBy: BaseLock.EXCLUSIVE, AbyssalSeal: true }
        } as unknown as Item;

        const divineMarkerWithoutBaseLock = {
            Property: { UltimatePadlock: true }
        } as unknown as Item;

        const mixedLegacyMarker = {
            Asset: { Name: "LeatherCuffs", Group: { Name: "ItemArms" } },
            Property: { LockedBy: BaseLock.EXCLUSIVE, AbyssalSeal: true, UltimatePadlock: true }
        } as unknown as Item;

        expect(isAbyssalSealLock(divineItem)).toBe(false);
        expect(isAbyssalSealLock(unmarkedBaseLock)).toBe(false);
        expect(isAbyssalSealLock(mixedLegacyMarker)).toBe(false);
        expect(isForeignLockedItem(mixedLegacyMarker)).toBe(true);
        expect(isForeignLockedItem(divineMarkerWithoutBaseLock)).toBe(true);
        expect(isForeignSavedItem({ property: { LockedBy: BaseLock.EXCLUSIVE, UltimatePadlock: true } })).toBe(true);
        expect(isForeignSavedItem({ property: { LockedBy: BaseLock.EXCLUSIVE } })).toBe(true);
        expect(isForeignSavedItem({ property: { LockedBy: BaseLock.EXCLUSIVE, AbyssalSeal: true } })).toBe(false);
        expect(isForeignLockedItem(divineItem)).toBe(true);
        expect(isForeignLockedItem(unmarkedBaseLock)).toBe(true);
        expect(isAbyssalSealLock(abyssalItem)).toBe(true);
        expect(isForeignLockedItem(abyssalItem)).toBe(false);
    });

    it("treats different addon markers as different locks even on the same BC base lock", () => {
        const divineItem = { Property: { LockedBy: BaseLock.EXCLUSIVE, LockMemberNumber: 77, UltimatePadlock: true } } as unknown as Item;
        const abyssalItem = { Property: { LockedBy: BaseLock.EXCLUSIVE, LockMemberNumber: 77, AbyssalSeal: true } } as unknown as Item;
        expect(remoteLockIdentity(divineItem)).not.toBe(remoteLockIdentity(abyssalItem));
    });
});
