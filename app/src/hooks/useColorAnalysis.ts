/**
 * hooks/useColorAnalysis.ts
 *
 * Custom React hook that manages the full color analysis lifecycle.
 * Handles loading state, error state, and calls the imageProcessor pipeline.
 *
 * States tracked:
 * - imageFile: the current File being analyzed
 * - imageUrl: object URL for preview display
 * - result: AnalysisResult when analysis completes
 * - isLoading: true during analysis
 * - error: error message string if something goes wrong
 * - appState: the app-level state machine (from 02_App_Flow.pdf)
 */

import { useState, useCallback } from 'react';
import { analyzeImage } from '../lib/imageProcessor';
import type { AnalysisResult, AppState } from '../types/color';

const MAX_FILE_SIZE_MB = 10;

interface UseColorAnalysisReturn {
    imageFile: File | null;
    imageUrl: string | null;
    result: AnalysisResult | null;
    isLoading: boolean;
    error: string | null;
    appState: AppState;
    handleImageFile: (file: File) => Promise<void>;
    resetAll: () => void;
    setAppState: (state: AppState) => void;
}

export function useColorAnalysis(): UseColorAnalysisReturn {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [appState, setAppState] = useState<AppState>('IDLE');

    const handleImageFile = useCallback(async (file: File) => {
        // Validate file size
        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setError('Please upload an image smaller than 10MB.');
            return;
        }

        // Validate file type
        const supported = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
        if (!supported.includes(file.type) && !file.name.toLowerCase().endsWith('.heic')) {
            setError('Only JPEG, PNG, WEBP, and HEIC images are supported.');
            return;
        }

        // Clean up previous object URL
        if (imageUrl) URL.revokeObjectURL(imageUrl);

        const newUrl = URL.createObjectURL(file);
        setImageFile(file);
        setImageUrl(newUrl);
        setError(null);
        setResult(null);
        setAppState('IMAGE_LOADED');
        setIsLoading(true);

        try {
            const analysisResult = await analyzeImage(file);
            setResult(analysisResult);
            setAppState('RESULT_READY');
        } catch (err) {
            console.error('Analysis failed:', err);
            setError('Something went wrong. Please try a different image.');
            setAppState('IDLE');
        } finally {
            setIsLoading(false);
        }
    }, [imageUrl]);

    const resetAll = useCallback(() => {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setImageFile(null);
        setImageUrl(null);
        setResult(null);
        setIsLoading(false);
        setError(null);
        setAppState('IDLE');
    }, [imageUrl]);

    return {
        imageFile,
        imageUrl,
        result,
        isLoading,
        error,
        appState,
        handleImageFile,
        resetAll,
        setAppState,
    };
}
