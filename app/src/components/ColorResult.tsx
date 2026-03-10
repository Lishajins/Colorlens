/**
 * components/ColorResult.tsx
 *
 * Zone B — Dominant color result display.
 *
 * Shows from 02_App_Flow.pdf — Step 3:
 * - Large color swatch strip (full-width, 72px)
 * - Shade name in prominent typography (Playfair 32px / 26px mobile)
 * - Hex code displayed and copyable with toast
 * - RGB and HSV values in smaller text
 * - 'View Full Details' toggle → opens DetailPanel
 *
 * Animation: opacity 0→1, translateY 8px→0, 250ms ease-out
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { DetectedColor } from '../types/color';
import ColorSwatch from './ColorSwatch';
import DetailPanel from './DetailPanel';
import { useClipboard } from '../hooks/useClipboard';

interface ColorResultProps {
    color: DetectedColor;
    processingTimeMs: number;
}

const ColorResult = ({ color, processingTimeMs }: ColorResultProps) => {
    const [detailOpen, setDetailOpen] = useState(false);
    const { copiedKey, copy } = useClipboard();

    return (
        <>
            <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                aria-label="Dominant color result"
                className="space-y-4"
            >
                {/* Large swatch strip */}
                <ColorSwatch color={color} height={72} showHex={true} />

                {/* Shade name & values */}
                <div className="px-1">
                    <h2
                        className="font-playfair text-text-primary"
                        style={{ fontSize: 'clamp(24px, 5vw, 32px)' }}
                    >
                        {color.shadeName}
                    </h2>

                    {/* Hex copy row */}
                    <div className="flex items-center gap-2 mt-1.5">
                        <button
                            id="btn-copy-hex"
                            onClick={() => copy(color.hex, 'dominant-hex')}
                            className="font-dm-mono transition-colors duration-300"
                            style={{
                                fontSize: '16px',
                                color: copiedKey === 'dominant-hex' ? '#2E7D32' : '#444444',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: 0,
                            }}
                            aria-label={`Copy hex code ${color.hex}`}
                        >
                            {copiedKey === 'dominant-hex' ? '✓ Copied' : color.hex}
                        </button>
                        <span className="text-text-muted" style={{ fontSize: '12px' }}>tap to copy</span>
                    </div>

                    {/* RGB & HSV quick values */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                        <span className="font-dm-sans text-text-muted" style={{ fontSize: '13px' }}>
                            RGB {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
                        </span>
                        <span className="font-dm-sans text-text-muted" style={{ fontSize: '13px' }}>
                            HSV {color.hsv.h}°, {color.hsv.s}%, {color.hsv.v}%
                        </span>
                        <span
                            className="font-dm-sans"
                            style={{
                                fontSize: '13px',
                                color: color.temperature === 'warm' ? '#BF360C' : color.temperature === 'cool' ? '#1565C0' : '#555555',
                            }}
                        >
                            {color.temperature === 'warm' ? '🟠 Warm' : color.temperature === 'cool' ? '🔵 Cool' : '⚪ Neutral'}
                        </span>
                    </div>

                    {/* Processing time micro-label */}
                    <p className="font-dm-sans text-text-muted mt-1" style={{ fontSize: '12px' }}>
                        Analyzed in {processingTimeMs}ms
                    </p>
                </div>

                {/* View Full Details toggle */}
                <button
                    id="btn-view-details"
                    onClick={() => setDetailOpen(true)}
                    className="w-full py-2.5 rounded-card border font-dm-sans font-medium text-text-secondary transition-all hover:border-text-primary hover:text-text-primary active:scale-95"
                    style={{ fontSize: '14px', borderColor: '#E0E0E0', background: 'none' }}
                    aria-expanded={detailOpen}
                >
                    View Full Details — HEX · RGB · HSV · LAB · CMYK
                </button>
            </motion.section>

            {/* Detail panel overlay */}
            <DetailPanel color={color} isOpen={detailOpen} onClose={() => setDetailOpen(false)} />
        </>
    );
};

export default ColorResult;
