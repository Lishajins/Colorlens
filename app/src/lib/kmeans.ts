/**
 * lib/kmeans.ts
 *
 * Custom K-Means++ clustering implementation in LAB color space.
 * Designed for perceptually accurate color extraction from images.
 *
 * Algorithm details from 06_AI_Implementation_Plan.pdf:
 * - K-Means++ initialization for better centroid spread
 * - Runs in LAB space (perceptually uniform)
 * - 3 runs, selects lowest within-cluster variance
 * - Convergence: max 50 iterations, threshold < 0.5 ΔE
 * - Perceptual weighting: center pixels 1.5×, border pixels 0.5×
 */

import type { LABColor } from '../types/color';

export interface WeightedLAB extends LABColor {
    weight: number;
}

/** Euclidean distance in LAB space (approximation of ΔE) */
function labDistance(a: LABColor, b: LABColor): number {
    const dL = a.L - b.L;
    const da = a.a - b.a;
    const db = a.b - b.b;
    return Math.sqrt(dL * dL + da * da + db * db);
}

/** K-Means++ initialization: picks spread-out initial centroids */
function kMeansPlusPlus(pixels: WeightedLAB[], k: number): LABColor[] {
    const centroids: LABColor[] = [];

    // 1. Choose first centroid randomly
    const firstIdx = Math.floor(Math.random() * pixels.length);
    centroids.push({ L: pixels[firstIdx].L, a: pixels[firstIdx].a, b: pixels[firstIdx].b });

    // 2. For each subsequent centroid, choose with probability ∝ distance²
    for (let i = 1; i < k; i++) {
        const distances = pixels.map((p) => {
            const minDist = Math.min(...centroids.map((c) => labDistance(p, c)));
            return minDist * minDist * p.weight;
        });

        const totalWeight = distances.reduce((sum, d) => sum + d, 0);
        let r = Math.random() * totalWeight;
        let chosenIdx = 0;
        for (let j = 0; j < distances.length; j++) {
            r -= distances[j];
            if (r <= 0) {
                chosenIdx = j;
                break;
            }
        }
        centroids.push({ L: pixels[chosenIdx].L, a: pixels[chosenIdx].a, b: pixels[chosenIdx].b });
    }
    return centroids;
}

/** Assign each pixel to nearest centroid, returns cluster indices */
function assignClusters(pixels: WeightedLAB[], centroids: LABColor[]): number[] {
    return pixels.map((p) => {
        let minDist = Infinity;
        let minIdx = 0;
        centroids.forEach((c, i) => {
            const d = labDistance(p, c);
            if (d < minDist) { minDist = d; minIdx = i; }
        });
        return minIdx;
    });
}

/** Recompute centroids as weighted mean of assigned pixels */
function recomputeCentroids(pixels: WeightedLAB[], assignments: number[], k: number): LABColor[] {
    return Array.from({ length: k }, (_, i) => {
        const clusterPixels = pixels.filter((_, idx) => assignments[idx] === i);
        if (clusterPixels.length === 0) {
            return { L: 50, a: 0, b: 0 }; // fallback for empty cluster
        }
        const totalWeight = clusterPixels.reduce((s, p) => s + p.weight, 0);
        const L = clusterPixels.reduce((s, p) => s + p.L * p.weight, 0) / totalWeight;
        const a = clusterPixels.reduce((s, p) => s + p.a * p.weight, 0) / totalWeight;
        const b = clusterPixels.reduce((s, p) => s + p.b * p.weight, 0) / totalWeight;
        return { L, a, b };
    });
}

/** Compute total within-cluster variance */
function withinClusterVariance(pixels: WeightedLAB[], assignments: number[], centroids: LABColor[]): number {
    return pixels.reduce((sum, p, i) => {
        const d = labDistance(p, centroids[assignments[i]]);
        return sum + d * d * p.weight;
    }, 0);
}

export interface KMeansResult {
    centroids: LABColor[];
    assignments: number[];
    clusterSizes: number[];
    dominancePercents: number[];
}

/**
 * Run K-Means clustering on weighted LAB pixels.
 * Runs 3 times and picks the result with lowest within-cluster variance.
 *
 * @param pixels - Array of LAB pixels with perceptual weights
 * @param k - Number of clusters (default 5 for palette, 3 for dominant)
 */
export function kMeans(pixels: WeightedLAB[], k: number): KMeansResult {
    const maxIter = 50;
    const convergeThreshold = 0.5;
    const runs = 3;

    let bestResult: KMeansResult | null = null;
    let bestVariance = Infinity;

    for (let run = 0; run < runs; run++) {
        let centroids = kMeansPlusPlus(pixels, k);
        let assignments = assignClusters(pixels, centroids);

        for (let iter = 0; iter < maxIter; iter++) {
            const newCentroids = recomputeCentroids(pixels, assignments, k);
            const maxMove = Math.max(...centroids.map((c, i) => labDistance(c, newCentroids[i])));
            centroids = newCentroids;
            assignments = assignClusters(pixels, centroids);
            if (maxMove < convergeThreshold) break;
        }

        const variance = withinClusterVariance(pixels, assignments, centroids);
        if (variance < bestVariance) {
            bestVariance = variance;
            const totalWeight = pixels.reduce((s, p) => s + p.weight, 0);
            const clusterSizes = Array.from({ length: k }, (_, i) =>
                pixels.filter((_, idx) => assignments[idx] === i).length
            );
            const clusterWeights = Array.from({ length: k }, (_, i) =>
                pixels.filter((_, idx) => assignments[idx] === i).reduce((s, p) => s + p.weight, 0)
            );
            const dominancePercents = clusterWeights.map((w) => (w / totalWeight) * 100);

            bestResult = { centroids, assignments, clusterSizes, dominancePercents };
        }
    }

    return bestResult!;
}
