/**
 * lib/imageProcessor.ts
 *
 * Core image analysis pipeline. Orchestrates:
 * 1. Image preprocessing (resize to 200×200 using Canvas)
 * 2. Pixel extraction + filtering transparent pixels
 * 3. Perceptual weighting (center 1.5×, border 0.5×)
 * 4. White/near-black filtering from palette
 * 5. K-Means clustering in LAB space
 * 6. Building DetectedColor and PaletteColor objects
 *
 * Reference: 06_AI_Implementation_Plan.pdf — full pipeline
 */

import chroma from 'chroma-js';
import { kMeans } from './kmeans';
import { findNearestShade } from './shadeMatcher';
import {
    toRGBColor,
    rgbToLAB,
    rgbToHSV,
    rgbToCMYK,
    rgbToHex,
    getTemperature,
    getContrastRatio,
} from './colorUtils';
import type { DetectedColor, PaletteColor, AnalysisResult, LABColor } from '../types/color';
import type { WeightedLAB } from './kmeans';

const MAX_DIM = 200; // Resize to max 200×200 before analysis

/**
 * Resize image to max 200×200 using a Canvas element.
 * Uses bicubic-style smoothing (imageSmoothingQuality: 'high').
 */
function resizeImage(img: HTMLImageElement): HTMLCanvasElement {
    const scale = Math.min(MAX_DIM / img.width, MAX_DIM / img.height, 1);
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return canvas;
}

/**
 * Extract weighted LAB pixels from a canvas.
 * - Filters fully transparent pixels (alpha < 128)
 * - Center 50% of image gets 1.5× weight
 * - Border pixels get 0.5× weight
 */
function extractWeightedPixels(canvas: HTMLCanvasElement): WeightedLAB[] {
    const ctx = canvas.getContext('2d')!;
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels: WeightedLAB[] = [];

    const cx = width / 2;
    const cy = height / 2;
    const halfW = width / 4;  // center zone: middle 50%
    const halfH = height / 4;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], alpha = data[i + 3];
        if (alpha < 128) continue; // skip transparent

        const pixelIndex = i / 4;
        const px = pixelIndex % width;
        const py = Math.floor(pixelIndex / width);

        // Perceptual weight based on position
        const inCenter = Math.abs(px - cx) < halfW && Math.abs(py - cy) < halfH;
        const weight = inCenter ? 1.5 : 0.5;

        const [L, la, lb] = chroma(r, g, b).lab();
        if (isFinite(L) && isFinite(la) && isFinite(lb)) {
            pixels.push({ L, a: la, b: lb, weight });
        }
    }
    return pixels;
}

/**
 * Filter out near-white (L>92) and near-black (L<8) colors from palette,
 * unless they represent >60% of total pixels (then they're intentional).
 */
function filterExtremeLuminance(
    centroids: LABColor[],
    dominancePercents: number[]
): boolean[] {
    return centroids.map((c, i) => {
        const isNearWhite = c.L > 92;
        const isNearBlack = c.L < 8;
        if ((isNearWhite || isNearBlack) && dominancePercents[i] < 60) {
            return false; // filter out
        }
        return true;
    });
}

/** Build a full DetectedColor object from an RGB centroid */
function buildDetectedColor(r: number, g: number, b: number): DetectedColor {
    const rgb = toRGBColor(r, g, b);
    const lab = rgbToLAB(rgb);
    const hsv = rgbToHSV(rgb);
    const cmyk = rgbToCMYK(rgb);
    const hex = rgbToHex(rgb);
    const shadeName = findNearestShade(lab);
    const temperature = getTemperature(hsv);
    const contrastOnWhite = getContrastRatio(hex, '#FFFFFF');
    const contrastOnBlack = getContrastRatio(hex, '#000000');

    return { hex, rgb, lab, hsv, cmyk, shadeName, temperature, contrastOnWhite, contrastOnBlack };
}

/** Convert LAB centroid back to approximate RGB via chroma.js */
function labToRGB(lab: LABColor): [number, number, number] {
    const c = chroma.lab(lab.L, lab.a, lab.b);
    const [r, g, b] = c.rgb();
    return [Math.round(r), Math.round(g), Math.round(b)];
}

/**
 * Main entry point: analyze an image file and return full AnalysisResult.
 * This is called from the useColorAnalysis hook.
 */
export async function analyzeImage(imageFile: File): Promise<AnalysisResult> {
    const startTime = Date.now();

    // Load image into HTMLImageElement
    const imageUrl = URL.createObjectURL(imageFile);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imageUrl;
    });
    URL.revokeObjectURL(imageUrl);

    const originalWidth = img.width;
    const originalHeight = img.height;

    // Step 1: Resize
    const canvas = resizeImage(img);

    // Step 2: Extract weighted LAB pixels
    const pixels = extractWeightedPixels(canvas);

    if (pixels.length < 5) {
        throw new Error('PROCESSING_FAILED');
    }

    // Step 3: K-Means for palette (k=5 clusters)
    const paletteResult = kMeans(pixels, 5);

    // Step 4: Filter extreme luminance
    const keepFlags = filterExtremeLuminance(paletteResult.centroids, paletteResult.dominancePercents);
    const validIndices = paletteResult.centroids
        .map((_, i) => i)
        .filter((i) => keepFlags[i]);

    // Step 5: Build palette colors, sorted by dominance
    const paletteColors: PaletteColor[] = validIndices
        .map((i) => {
            const [r, g, b] = labToRGB(paletteResult.centroids[i]);
            return {
                ...buildDetectedColor(r, g, b),
                dominancePercent: paletteResult.dominancePercents[i],
                clusterSize: paletteResult.clusterSizes[i],
            };
        })
        .sort((a, b) => b.dominancePercent - a.dominancePercent);

    // Step 6: Dominant color — use k=3, pick largest cluster
    const dominantResult = kMeans(pixels, 3);
    let dominantIdx = 0;
    let maxDominance = -1;
    dominantResult.dominancePercents.forEach((d, i) => {
        if (d > maxDominance) { maxDominance = d; dominantIdx = i; }
    });
    const [dr, dg, db] = labToRGB(dominantResult.centroids[dominantIdx]);
    const dominant = buildDetectedColor(dr, dg, db);

    return {
        dominant,
        palette: paletteColors,
        imageWidth: originalWidth,
        imageHeight: originalHeight,
        processingTimeMs: Date.now() - startTime,
    };
}
