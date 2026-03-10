/**
 * types/modules.d.ts
 *
 * Type declarations for npm packages that don't ship with TypeScript types.
 */

/** delta-e: CIEDE2000 color difference calculation */
declare module 'delta-e' {
    interface LABInput {
        L: number;
        A: number;
        B: number;
    }
    export function DeltaE00(lab1: LABInput, lab2: LABInput): number;
    export function DeltaE76(lab1: LABInput, lab2: LABInput): number;
    export function DeltaE94(lab1: LABInput, lab2: LABInput): number;
}

/** color-name-list: dataset of 30,000+ named colors */
declare module 'color-name-list' {
    interface ColorEntry {
        name: string;
        hex: string;
    }
    const colorNameList: ColorEntry[];
    export default colorNameList;
}
