import { describe, expect, it } from "vitest";
import { MOD_KEY, MOD_NAME, PADLOCK_ASSET_NAME, INSPECT_SCREEN_NAME, STRICT_REMOTE_SCREEN_NAME, STRICT_MARK_KEY } from "@/config";
import { isMarked, mark, unmark } from "@/features/padlock/marker";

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
        mark(abyssalItem);
        expect(isMarked(abyssalItem)).toBe(true);
        expect((abyssalItem.Property as unknown as Record<string, unknown>)?.AbyssalSeal).toBe(true);
        expect((abyssalItem.Property as unknown as Record<string, unknown>)?.UltimatePadlock).toBeUndefined();

        unmark(abyssalItem);
        expect(isMarked(abyssalItem)).toBe(false);
        expect((divineItem.Property as unknown as Record<string, unknown>)?.UltimatePadlock).toBe(true);
    });
});
