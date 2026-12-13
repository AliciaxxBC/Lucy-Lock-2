/**
 * Identity for an item lock during remote wardrobe Undo.
 * Bondage Club base-lock type is shared by custom locks, so compare owner and explicit addon markers too.
 */
export function remoteLockIdentity(item: Item | undefined): string {
    const property = item?.Property as Record<string, unknown> | undefined;
    if (!property?.LockedBy) return "";
    const addonMarkers = Object.entries(property)
        .filter(([key, value]) => value === true && /(?:padlock|seal)$/i.test(key))
        .map(([key]) => key)
        .sort();
    return JSON.stringify([property.LockedBy, property.LockMemberNumber ?? null, addonMarkers]);
}
