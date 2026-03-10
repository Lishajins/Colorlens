/**
 * lib/shadeMatcher.ts
 *
 * Matches a LAB color to the nearest named shade using Delta-E 2000 (CIEDE2000).
 * Uses a pre-converted dataset of ~4,900 curated named colors (color-name-list bestof),
 * with hex values pre-converted to LAB coordinates at build time for fast lookup.
 *
 * Reference: 06_AI_Implementation_Plan.pdf — Stage 3: Shade Name Matching
 *
 * Confidence threshold: if nearest ΔE2000 > 8.0, shade name is prefixed with '~'
 * to indicate it's approximate.
 */

import { COLOR_NAMES } from './colorNamesData';
import type { LABColor } from '../types/color';

/**
 * Delta-E 2000 (CIEDE2000) implementation — inlined for accuracy.
 * Industry standard for perceptually uniform color difference.
 *
 * Reference: Sharma et al. (2005) — The CIEDE2000 Color-Difference Formula
 */
function deltaE2000(lab1: LABColor, lab2: LABColor): number {
    const { L: L1, a: a1, b: b1 } = lab1;
    const { L: L2, a: a2, b: b2 } = lab2;

    const kL = 1, kC = 1, kH = 1;
    const TO_RAD = Math.PI / 180;

    const C1 = Math.sqrt(a1 * a1 + b1 * b1);
    const C2 = Math.sqrt(a2 * a2 + b2 * b2);
    const Cab = (C1 + C2) / 2;
    const Cab7 = Math.pow(Cab, 7);
    const G = 0.5 * (1 - Math.sqrt(Cab7 / (Cab7 + 6103515625))); // 25^7
    const a1p = a1 * (1 + G);
    const a2p = a2 * (1 + G);
    const C1p = Math.sqrt(a1p * a1p + b1 * b1);
    const C2p = Math.sqrt(a2p * a2p + b2 * b2);

    let h1p = Math.atan2(b1, a1p) / TO_RAD;
    if (h1p < 0) h1p += 360;
    let h2p = Math.atan2(b2, a2p) / TO_RAD;
    if (h2p < 0) h2p += 360;

    const dLp = L2 - L1;
    const dCp = C2p - C1p;

    let dhp: number;
    if (C1p * C2p === 0) dhp = 0;
    else if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
    else if (h2p - h1p > 180) dhp = h2p - h1p - 360;
    else dhp = h2p - h1p + 360;

    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * TO_RAD);
    const Lbar = (L1 + L2) / 2;
    const Cbar = (C1p + C2p) / 2;

    let hbar: number;
    if (C1p * C2p === 0) hbar = h1p + h2p;
    else if (Math.abs(h1p - h2p) <= 180) hbar = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hbar = (h1p + h2p + 360) / 2;
    else hbar = (h1p + h2p - 360) / 2;

    const T = 1
        - 0.17 * Math.cos((hbar - 30) * TO_RAD)
        + 0.24 * Math.cos(2 * hbar * TO_RAD)
        + 0.32 * Math.cos((3 * hbar + 6) * TO_RAD)
        - 0.20 * Math.cos((4 * hbar - 63) * TO_RAD);

    const SL = 1 + 0.015 * Math.pow(Lbar - 50, 2) / Math.sqrt(20 + Math.pow(Lbar - 50, 2));
    const SC = 1 + 0.045 * Cbar;
    const SH = 1 + 0.015 * Cbar * T;

    const Cbar7 = Math.pow(Cbar, 7);
    const RC = 2 * Math.sqrt(Cbar7 / (Cbar7 + 6103515625));
    const dTheta = 30 * Math.exp(-Math.pow((hbar - 275) / 25, 2));
    const RT = -Math.sin(2 * dTheta * TO_RAD) * RC;

    return Math.sqrt(
        Math.pow(dLp / (kL * SL), 2) +
        Math.pow(dCp / (kC * SC), 2) +
        Math.pow(dHp / (kH * SH), 2) +
        RT * (dCp / (kC * SC)) * (dHp / (kH * SH))
    );
}

/**
 * Find the nearest named shade for a given LAB color.
 * Returns shade name (with '~' prefix if min ΔE2000 > 8.0 = approximate match).
 */
export function findNearestShade(lab: LABColor): string {
    let minDelta = Infinity;
    let bestName = 'Unknown';

    for (let i = 0; i < COLOR_NAMES.length; i++) {
        const entry = COLOR_NAMES[i];
        const candidate: LABColor = { L: entry.L, a: entry.a, b: entry.b };
        const delta = deltaE2000(lab, candidate);
        if (delta < minDelta) {
            minDelta = delta;
            bestName = entry.n;
        }
    }

    // Confidence threshold from the AI Implementation Plan doc
    return minDelta > 8.0 ? `~${bestName}` : bestName;
}
