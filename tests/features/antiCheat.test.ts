import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

type Hook = (args: any[], next: (args: any[]) => any) => any;
const hooks = new Map<string, Hook>();

vi.mock("@/utils/hooks", () => ({
    HookPriority: { TOP: 0, OVERRIDE_BEHAVIOR: 1, ADD_BEHAVIOR: 2 },
    createScopeFlag: () => ({ active: false, run: <T>(fn: () => T) => fn() }),
    hook: (name: string, _priority: number, callback: Hook) => hooks.set(name, callback),
    hookOptional: (name: string, _priority: number, callback: Hook) => {
        hooks.set(name, callback);
        return true;
    }
}));
vi.mock("@/features/remoteControl/state", () => ({ remoteControlState: { interacting: false } }));
vi.mock("@/storage", () => ({
    modStorage: { padlock: { enabled: true, strict: true, antiGarbleOff: true, antiDeafOff: true } },
    storageOf: () => ({ padlock: { enabled: true, locks: { ItemArms: {}, ItemMouth: {}, ItemEars: {} } } })
}));
vi.mock("@/features/padlock/enforcement", () => ({ scheduleRestore: vi.fn() }));
vi.mock("@/features/padlock/eventLog", () => ({ logPadlockEvent: vi.fn() }));
vi.mock("@/features/padlock/guards", () => ({
    hadRecentTrustedClick: () => true,
    installTrustedClickTracker: vi.fn(),
    isExternalContext: () => true,
    notifyBypassAttempt: vi.fn(),
    restoreCooldown: { active: false },
    safewordAction: { run: (fn: () => unknown) => fn() }
}));
vi.mock("@/features/padlock/registry", () => ({
    getPadlockSettings: () => ({ preventCheatButtons: true, item: { name: "LeatherCuffs" } }),
    hasKeyToPadlock: () => false,
    playerLockGroups: () => ["ItemArms", "ItemMouth", "ItemEars"],
    nonForeignPadlockGroups: () => ["ItemArms", "ItemMouth", "ItemEars"],
    playerCheatsBlocked: () => false
}));
vi.mock("@/features/padlock/collarLock", () => ({ breakRefusal: () => null }));
vi.mock("@/sdk/ui/toasts", () => ({ toasts: { error: vi.fn() } }));
vi.mock("@/sdk/characters", () => ({ findCharacter: () => null, nickname: () => "Tester" }));
vi.mock("@/sdk/messaging", () => ({ sendAction: vi.fn() }));

const { registerAntiCheat, refreshUngarbledSettingGuard } = await import("@/features/padlock/antiCheat");
const { notifyBypassAttempt } = await import("@/features/padlock/guards");
const { modStorage } = await import("@/storage");

/** A restrained player (cannot interact) with protected padlocks on ItemArms, ItemMouth and ItemEars, in a chat room. */
const senses = { gag: 0, gagFrom: "ItemMouth", deaf: 0, deafFrom: "ItemEars" };
const player = { IsPlayer: () => true, CanInteract: () => false, MemberNumber: 1, GetDeafLevel: () => senses.deaf };
type MessageCallback = (data: any, sender: any, msg: string, metadata: any) => unknown;
const messageHandlers: { Priority: number; Callback: MessageCallback }[] = [];
const ungarbledBox = { label: "ShowUngarbledMessages", check: () => true, disabled: (disable: boolean) => disable };
const socketEmit = vi.fn();

beforeAll(() => {
    Object.assign(globalThis, {
        PreferenceSubscreenImmersionCheckboxes: [ungarbledBox],
        Player: player,
        ServerSocket: { emit: socketEmit },
        ServerPlayerIsInChatRoom: () => true,
        InventoryGet: (_c: unknown, group: string) => ({ Asset: { Name: "Previous" }, group }),
        InventoryItemHasEffect: (item: { group: string }, effect: string) => item.group === senses.deafFrom && effect === "DeafHeavy",
        SpeechTransformGagGarbleIntensity: () => senses.gag,
        SpeechGetGagLevel: (_c: unknown, groups: string[]) => (groups.includes(senses.gagFrom) ? senses.gag : 0),
        ChatRoomRegisterMessageHandler: (handler: { Priority: number; Callback: MessageCallback }) => messageHandlers.push(handler)
    });
    registerAntiCheat();
});


describe("shared ModSDK game-function hooks", () => {
    it("registers the direct socket guard as a ModSDK hook instead of replacing emit", () => {
        expect(hooks.has("ServerSocket.emit")).toBe(true);
        expect((globalThis as any).ServerSocket.emit).toBe(socketEmit);
        const next = vi.fn(() => "next-result");
        expect(hooks.get("ServerSocket.emit")!(["OtherEvent", {}], next)).toBe("next-result");
        expect(next).toHaveBeenCalledOnce();
    });
});

describe("shared ungarbled-message preference composition", () => {
    it("keeps both addon guards after another addon wraps the same checkbox and WCE updates it", () => {
        let divineBlocked = false;
        let divineCheck = ungarbledBox.check;
        let divineDisabled = ungarbledBox.disabled;
        Object.defineProperties(ungarbledBox, {
            check: {
                configurable: true,
                get: () => () => !divineBlocked && divineCheck(),
                set: (fn: () => boolean) => { divineCheck = fn; }
            },
            disabled: {
                configurable: true,
                get: () => (disableButtons: boolean) => divineBlocked || (divineDisabled ? divineDisabled(disableButtons) : disableButtons),
                set: (fn: (disableButtons: boolean) => boolean) => { divineDisabled = fn; }
            }
        });

        refreshUngarbledSettingGuard();
        divineBlocked = true;
        expect(ungarbledBox.check()).toBe(false);
        expect(ungarbledBox.disabled(false)).toBe(true);

        // A later WCE assignment must flow through the previous addon's setter.
        ungarbledBox.check = () => true;
        ungarbledBox.disabled = () => false;
        expect(ungarbledBox.check()).toBe(false);
        expect(ungarbledBox.disabled(false)).toBe(true);

        divineBlocked = false;
        senses.deaf = 2;
        senses.deafFrom = "ItemEars";
        expect(ungarbledBox.check()).toBe(false);
        expect(ungarbledBox.disabled(false)).toBe(true);

        senses.deaf = 0;
        expect(ungarbledBox.check()).toBe(true);
        expect(ungarbledBox.disabled(false)).toBe(false);
    });
});

describe("external wardrobe guard", () => {
    beforeEach(() => vi.mocked(notifyBypassAttempt).mockClear());

    const wear = (group: string) => {
        const next = vi.fn(() => "worn");
        const result = hooks.get("InventoryWear")!([player, "Asset", group], next);
        return { next, result };
    };

    it.each(["HairAccessory2", "TailStraps", "Wings"])("lets mods like BCAR animate %s", (group) => {
        const { next, result } = wear(group);
        expect(next).toHaveBeenCalledOnce();
        expect(result).toBe("worn");
        expect(notifyBypassAttempt).not.toHaveBeenCalled();
    });

    it("still blocks other wardrobe changes while restrained", () => {
        const { next } = wear("Cloth");
        expect(next).not.toHaveBeenCalled();
        expect(notifyBypassAttempt).toHaveBeenCalledWith("external wardrobe button", player);
    });
});

describe("anti garble guard", () => {
    const send = () => {
        const next = vi.fn((args: any[]) => args[1]);
        const sent = hooks.get("ServerSend")!(["ChatRoomChat", {
            Type: "Chat",
            Content: "mmph",
            Dictionary: [{ Effects: ["gagHeavy"], Original: "help" }, { Tag: "ReplyId", ReplyId: "1" }]
        }], next);
        return sent.Dictionary;
    };

    it("drops the ungarbled text while the gag is d-locked", () => {
        senses.gag = 3;
        senses.gagFrom = "ItemMouth";
        expect(send()).toEqual([{ Effects: ["gagHeavy"] }, { Tag: "ReplyId", ReplyId: "1" }]);
    });

    it("leaves it when not gagged", () => {
        senses.gag = 0;
        expect(send()[0].Original).toBe("help");
    });

    it("leaves it when anti garble is allowed", () => {
        senses.gag = 3;
        senses.gagFrom = "ItemMouth";
        delete modStorage.padlock.antiGarbleOff;
        expect(send()[0].Original).toBe("help");
        modStorage.padlock.antiGarbleOff = true;
    });

    it("works outside strict mode", () => {
        senses.gag = 3;
        senses.gagFrom = "ItemMouth";
        modStorage.padlock.strict = false;
        expect(send()[0].Original).toBeUndefined();
        modStorage.padlock.strict = true;
    });

    it("leaves it when the gag is not d-locked", () => {
        senses.gag = 3;
        senses.gagFrom = "ItemMouth2";
        expect(send()[0].Original).toBe("help");
    });
});

describe("anti deafen guard", () => {
    const shown = (type: string) => {
        const metadata = { OriginalMsg: "hello" };
        const handler = messageHandlers.find((h) => h.Priority === 450)!;
        handler.Callback({ Type: type }, {}, "h-llo", metadata);
        return metadata.OriginalMsg;
    };

    it("hides the original text while d-locked headphones deafen", () => {
        senses.deaf = 2;
        senses.deafFrom = "ItemEars";
        expect(shown("Chat")).toBeUndefined();
    });

    it("keeps it when the deafening item is not d-locked", () => {
        senses.deaf = 2;
        senses.deafFrom = "ItemHood";
        expect(shown("Chat")).toBe("hello");
        senses.deafFrom = "ItemEars";
    });

    it("keeps it when anti deafen is allowed", () => {
        senses.deaf = 2;
        senses.deafFrom = "ItemEars";
        delete modStorage.padlock.antiDeafOff;
        expect(shown("Chat")).toBe("hello");
        modStorage.padlock.antiDeafOff = true;
    });

    it("keeps it when hearing", () => {
        senses.deaf = 0;
        expect(shown("Chat")).toBe("hello");
    });

    it("keeps it on emotes", () => {
        senses.deaf = 2;
        expect(shown("Emote")).toBe("hello");
    });

    it("greys out BC's ungarbled messages box while d-locked headphones deafen", () => {
        senses.deaf = 2;
        senses.deafFrom = "ItemEars";
        expect(ungarbledBox.check()).toBe(false);
        expect(ungarbledBox.disabled(false)).toBe(true);
        senses.deaf = 0;
        expect(ungarbledBox.check()).toBe(true);
        expect(ungarbledBox.disabled(false)).toBe(false);
    });

    it("keeps the box greyed after WCE replaces its rule", () => {
        ungarbledBox.disabled = () => false;
        senses.deaf = 2;
        senses.deafFrom = "ItemEars";
        expect(ungarbledBox.disabled(false)).toBe(true);
        senses.deaf = 0;
        expect(ungarbledBox.disabled(false)).toBe(false);
    });
});
