/** Injected by esbuild (`scripts/build.mjs`). */
declare const IS_DEV: boolean;

declare module "*.png" {
    const dataUrl: string;
    export default dataUrl;
}

interface Character {
    /** Public snapshot received from this character. */
    AbyssalSeal?: import("../core/types").ModStorage
}

interface ItemProperties {
    /** Abyssal Seal marker; our hooks keep it through bundles. */
    AbyssalSeal?: boolean
}
