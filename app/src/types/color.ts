/**
 * types/color.ts
 *
 * All TypeScript interfaces and types for ColorLens.
 * These match the data structures defined in 05_Backend_Schema.pdf.
 */

export interface RGBColor {
    r: number; // 0–255
    g: number; // 0–255
    b: number; // 0–255
}

export interface LABColor {
    L: number; // 0–100
    a: number; // -128–127
    b: number; // -128–127
}

export interface HSVColor {
    h: number; // 0–360
    s: number; // 0–100
    v: number; // 0–100
}

export interface CMYKColor {
    c: number; // 0–100
    m: number; // 0–100
    y: number; // 0–100
    k: number; // 0–100
}

export interface DetectedColor {
    hex: string;       // '#E94560'
    rgb: RGBColor;
    lab: LABColor;
    hsv: HSVColor;
    cmyk: CMYKColor;
    shadeName: string; // 'Crimson Rose'
    temperature: 'warm' | 'cool' | 'neutral';
    contrastOnWhite: number; // WCAG ratio
    contrastOnBlack: number;
}

export interface PaletteColor extends DetectedColor {
    dominancePercent: number; // 0–100, portion of pixels in this cluster
    clusterSize: number;       // raw pixel count
}

export interface AnalysisResult {
    dominant: DetectedColor;
    palette: PaletteColor[];  // array of 5
    imageWidth: number;
    imageHeight: number;
    processingTimeMs: number;
}

/** App-level state machine states (from 02_App_Flow.pdf) */
export type AppState =
    | 'IDLE'
    | 'IMAGE_LOADED'
    | 'RESULT_READY'
    | 'PALETTE_EXPANDED'
    | 'DETAIL_OPEN';
