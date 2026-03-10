/**
 * lib/colorUtils.ts
 *
 * Utility functions for color space conversions and contrast calculations.
 * Uses chroma.js for accurate RGB ↔ LAB ↔ HSV ↔ CMYK conversions.
 * Implements WCAG 2.1 contrast ratio calculation.
 *
 * Reference: 06_AI_Implementation_Plan.pdf, 05_Backend_Schema.pdf
 */

import chroma from 'chroma-js';
import type { RGBColor, LABColor, HSVColor, CMYKColor } from '../types/color';

/** Convert [r,g,b] array to our RGBColor object */
export function toRGBColor(r: number, g: number, b: number): RGBColor {
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
}

/** Convert RGB to LAB using chroma.js */
export function rgbToLAB(rgb: RGBColor): LABColor {
    const [L, a, b] = chroma(rgb.r, rgb.g, rgb.b).lab();
    return { L, a, b };
}

/** Convert RGB to HSV using chroma.js */
export function rgbToHSV(rgb: RGBColor): HSVColor {
    const [h, s, v] = chroma(rgb.r, rgb.g, rgb.b).hsv();
    return {
        h: Math.round(h || 0),
        s: Math.round(s * 100),
        v: Math.round(v * 100),
    };
}

/** Convert RGB to CMYK */
export function rgbToCMYK(rgb: RGBColor): CMYKColor {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    const c = (1 - r - k) / (1 - k);
    const m = (1 - g - k) / (1 - k);
    const y = (1 - b - k) / (1 - k);
    return {
        c: Math.round(c * 100),
        m: Math.round(m * 100),
        y: Math.round(y * 100),
        k: Math.round(k * 100),
    };
}

/** Convert RGB to hex string like '#E94560' */
export function rgbToHex(rgb: RGBColor): string {
    return chroma(rgb.r, rgb.g, rgb.b).hex().toUpperCase();
}

/**
 * Determine color temperature from HSV hue.
 * Warm: reds, oranges, yellows (hue 0–60 and 320–360)
 * Cool: greens, blues, purples (hue 90–270)
 * Neutral: the rest / near-gray
 */
export function getTemperature(hsv: HSVColor): 'warm' | 'cool' | 'neutral' {
    // Low saturation or value = neutral
    if (hsv.s < 15 || hsv.v < 15) return 'neutral';
    const h = hsv.h;
    if ((h >= 0 && h < 65) || h >= 320) return 'warm';
    if (h >= 90 && h < 270) return 'cool';
    return 'neutral';
}

/**
 * Calculate WCAG 2.1 relative luminance for a hex color.
 * Returns luminance value (0–1).
 */
export function getLuminance(hex: string): number {
    const rgb = chroma(hex).rgb();
    const [r, g, b] = rgb.map((c) => {
        const sRGB = c / 255;
        return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculate WCAG contrast ratio between two colors.
 * Returns ratio (1–21).
 */
export function getContrastRatio(hex1: string, hex2: string): number {
    const L1 = getLuminance(hex1);
    const L2 = getLuminance(hex2);
    const lighter = Math.max(L1, L2);
    const darker = Math.min(L1, L2);
    return parseFloat(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Determine whether text on a given background should be black or white.
 * Returns '#FFFFFF' or '#1A1A2E' depending on contrast.
 */
export function getAutoTextColor(hex: string): string {
    const L = getLuminance(hex);
    return L > 0.35 ? '#1A1A2E' : '#FFFFFF';
}
