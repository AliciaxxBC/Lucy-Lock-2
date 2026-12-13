/** Marks a BC base lock as an Abyssal Seal; kept in bundles by the ItemProperties hooks in `integration.ts`. */
import { BaseLock, isBaseLock } from "@/core/roles";

export function isMarked(item: Item | null | undefined): boolean {
    // The old Divine Padlock marker takes precedence if a legacy hook left both flags on one item.
    return item?.Property?.AbyssalSeal === true && item.Property.UltimatePadlock !== true;
}

/** A locked item without our exclusive marker belongs to another lock system. Never claim it. */
export function isForeignLockedItem(item: Item | null | undefined): boolean {
    return item?.Property?.UltimatePadlock === true || (!!item?.Property?.LockedBy && !isMarked(item));
}

export function mark(item: Item): void {
    item.Property ??= {};
    if (item.Property.UltimatePadlock === true) return;
    item.Property.AbyssalSeal = true;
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
