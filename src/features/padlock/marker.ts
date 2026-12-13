/** Marks a BC base lock as an Abyssal Seal; kept in bundles by the ItemProperties hooks in `integration.ts`. */
import { BaseLock, isBaseLock } from "@/core/roles";

export function isMarked(item: Item | null | undefined): boolean {
    // The old Divine Padlock marker takes precedence if a legacy hook left both flags on one item.
    const property = item?.Property as (ItemProperties & Record<string, unknown>) | undefined;
    return property?.AbyssalSeal === true && property.UltimatePadlock !== true;
}

/** A BC base-lock type is not addon identity: only our exclusive item marker counts. */
export function isAbyssalSealLock(item: Item | null | undefined, _target?: Character | null): boolean {
    return !!item && isMarked(item) && hasBaseLock(item);
}

/** Detect a foreign marker or a base lock without our explicit item marker. */
export function isForeignLockProperties(property: unknown): boolean {
    if (typeof property !== "object" || property === null) return false;
    const value = property as Record<string, unknown>;
    return value.UltimatePadlock === true || (!!value.LockedBy && value.AbyssalSeal !== true);
}

/** A saved look can outlive its item: never recreate an item with a foreign lock identity. */
export function isForeignSavedItem(saved: { property?: unknown } | null | undefined): boolean {
    return !!saved && isForeignLockProperties(saved.property);
}

/** A locked item without our exclusive marker belongs to another lock system. Never claim it. */
export function isForeignLockedItem(item: Item | null | undefined): boolean {
    return !!item && (isForeignLockProperties(item.Property) || (!!item.Property?.LockedBy && !isMarked(item)));
}

export function mark(item: Item): void {
    item.Property ??= {};
    const property = item.Property as ItemProperties & Record<string, unknown>;
    if (property.UltimatePadlock === true) return;
    property.AbyssalSeal = true;
}

export function unmark(item: Item | null | undefined): void {
    if (item?.Property) delete item.Property.AbyssalSeal;
}

/** Bondage Club base-lock types; they are not addon identity. */
export function hasBaseLock(item: Item | null | undefined): boolean {
    return isBaseLock(item?.Property?.LockedBy);
}

export function lockedBy(item: Item | null | undefined): BaseLock | undefined {
    const value = item?.Property?.LockedBy;
    return isBaseLock(value) ? value : undefined;
}

export function groupOf(item: Item): AssetGroupItemName {
    return item.Asset.Group.Name as AssetGroupItemName;
}
