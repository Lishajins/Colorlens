/**
 * App.tsx
 *
 * Main SPA orchestrator for ColorLens.
 * Manages app state machine and renders all four zones:
 *   Header, Zone A (Input), Zone B (Result), Zone C (Palette)
 *
 * All interactions happen on one scrollable page (SPA).
 * No routing needed — zones expand/collapse in place.
 *
 * Reference: 02_App_Flow.pdf — Section 1 & 6 (State Machine)
 */

import { useState } from 'react';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import LoadingSpinner from './components/LoadingSpinner';
import ColorResult from './components/ColorResult';
import PaletteGenerator from './components/PaletteGenerator';
import { useColorAnalysis } from './hooks/useColorAnalysis';

function App() {
  const {
    imageUrl,
    result,
    isLoading,
    error,
    appState,
    handleImageFile,
    resetAll,
    setAppState,
  } = useColorAnalysis();

  const [paletteExpanded, setPaletteExpanded] = useState(false);

  // Reset palette when resetting image
  const handleReset = () => {
    setPaletteExpanded(false);
    resetAll();
  };

  // Toggle palette zone; transition state to PALETTE_EXPANDED
  const handlePaletteToggle = () => {
    const nextExpanded = !paletteExpanded;
    setPaletteExpanded(nextExpanded);
    if (nextExpanded) {
      setAppState('PALETTE_EXPANDED');
    } else {
      setAppState('RESULT_READY');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Centered content column — max 640px, mobile-first */}
      <div className="mx-auto w-full px-4 pb-16" style={{ maxWidth: '640px' }}>

        {/* Header — Brand identity */}
        <Header />

        {/* Zone A — Input: Upload / Camera */}
        <section className="mt-2 mb-8" aria-label="Image input zone">
          <UploadZone
            imageUrl={imageUrl}
            onImageFile={handleImageFile}
            onReset={handleReset}
            error={error}
            isLoading={isLoading}
          />
        </section>

        {/* Zone B — Color Detection Result */}
        {isLoading && (
          <section aria-label="Processing" className="mb-8">
            <LoadingSpinner />
          </section>
        )}

        {result && !isLoading && (
          <>
            <section className="mb-8" aria-label="Color analysis result">
              <ColorResult
                color={result.dominant}
                processingTimeMs={result.processingTimeMs}
              />
            </section>

            {/* Zone C — Palette Generator */}
            {result.palette.length > 0 && (
              <section aria-label="Color palette generator">
                <PaletteGenerator
                  palette={result.palette}
                  isExpanded={paletteExpanded}
                  onToggle={handlePaletteToggle}
                />
              </section>
            )}
          </>
        )}

        {/* Idle hint — only shown in IDLE state */}
        {appState === 'IDLE' && !isLoading && !result && (
          <div className="text-center py-4">
            <p className="font-dm-sans text-text-muted" style={{ fontSize: '14px' }}>
              Upload a photo to see its colors ↑
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
