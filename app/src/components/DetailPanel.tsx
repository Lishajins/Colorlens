/**
 * components/DetailPanel.tsx
 *
 * Full color details panel showing HEX, RGB, HSV, LAB, CMYK, temperature,
 * and WCAG contrast ratios.
 *
 * Behavior from 02_App_Flow.pdf — Step 3 & Step 6:
 * - 'View Full Details' toggle on dominant color result
 * - Tap any palette swatch → expands to same panel
 *
 * Layout from 04_Frontend_Guidelines.pdf — 6.4 Detail Panel:
 * - Bottom sheet on mobile (slides up)
 * - Right panel on desktop
 * - Dark overlay behind it (rgba(0,0,0,0.4))
 * - Contains: large swatch, all color values in clean grid
 */

import { motion, AnimatePresence } from 'framer-motion';
import type { DetectedColor } from '../types/color';
import { getAutoTextColor } from '../lib/colorUtils';
import { useClipboard } from '../hooks/useClipboard';

interface DetailPanelProps {
    color: DetectedColor | null;
    isOpen: boolean;
    onClose: () => void;
}

interface ValueRowProps {
    label: string;
    value: string;
    copyText?: string;
    isCopied?: boolean;
    onCopy?: () => void;
}

const ValueRow = ({ label, value, copyText, isCopied, onCopy }: ValueRowProps) => (
    <div className="flex items-center justify-between py-2.5 border-b border-border-color last:border-b-0">
        <span
            className="font-dm-sans uppercase tracking-widest text-text-muted"
            style={{ fontSize: '11px', letterSpacing: '0.08em' }}
        >
            {label}
        </span>
        <span
            className="font-dm-mono transition-colors duration-300"
            style={{ fontSize: '14px', color: isCopied ? '#2E7D32' : '#444444', cursor: onCopy ? 'pointer' : 'default' }}
            onClick={onCopy}
            role={onCopy ? 'button' : undefined}
        >
            {isCopied ? '✓ Copied' : value}
            {copyText && !isCopied && <span className="ml-1 text-text-muted" style={{ fontSize: '11px' }}>⎘</span>}
        </span>
    </div>
);

const WCAGBadge = ({ ratio, label }: { ratio: number; label: string }) => {
    const passAA = ratio >= 4.5;
    const passAAA = ratio >= 7;
    return (
        <div className="flex flex-col items-center gap-1">
            <span className="font-dm-mono font-medium text-text-primary" style={{ fontSize: '16px' }}>{ratio.toFixed(1)}:1</span>
            <span className="font-dm-sans text-text-muted" style={{ fontSize: '11px' }}>{label}</span>
            <div className="flex gap-1">
                <span
                    className="px-1.5 py-0.5 rounded font-dm-sans font-medium"
                    style={{ fontSize: '10px', background: passAA ? '#E8F5E9' : '#FFEBEE', color: passAA ? '#2E7D32' : '#C62828' }}
                >
                    {passAA ? '✓ AA' : '✗ AA'}
                </span>
                <span
                    className="px-1.5 py-0.5 rounded font-dm-sans font-medium"
                    style={{ fontSize: '10px', background: passAAA ? '#E8F5E9' : '#FFEBEE', color: passAAA ? '#2E7D32' : '#C62828' }}
                >
                    {passAAA ? '✓ AAA' : '✗ AAA'}
                </span>
            </div>
        </div>
    );
};

const DetailPanel = ({ color, isOpen, onClose }: DetailPanelProps) => {
    const { copiedKey, copy } = useClipboard();

    if (!color) return null;

    const textOnSwatch = getAutoTextColor(color.hex);
    const tempLabels = { warm: '🟠 Warm', cool: '🔵 Cool', neutral: '⚪ Neutral' };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        key="overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-40"
                        style={{ background: 'rgba(0,0,0,0.4)' }}
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Panel — bottom sheet on mobile, right panel on desktop */}
                    <motion.div
                        key="panel"
                        role="dialog"
                        aria-label="Color detail panel"
                        aria-modal="true"
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-panel overflow-y-auto"
                        style={{ maxHeight: '85vh' }}
                    >
                        {/* Large swatch header */}
                        <div
                            className="w-full flex items-end justify-between px-5 pb-4 pt-6 relative"
                            style={{ backgroundColor: color.hex, minHeight: '100px' }}
                        >
                            <div>
                                <p
                                    className="font-playfair font-bold"
                                    style={{ color: textOnSwatch, fontSize: '26px' }}
                                >
                                    {color.shadeName}
                                </p>
                                <p
                                    className="font-dm-mono mt-0.5"
                                    style={{ color: textOnSwatch, fontSize: '14px', opacity: 0.8 }}
                                >
                                    {color.hex}
                                </p>
                            </div>
                            <button
                                id="btn-close-detail"
                                onClick={onClose}
                                className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity hover:opacity-70"
                                style={{ background: 'rgba(0,0,0,0.2)', color: textOnSwatch }}
                                aria-label="Close detail panel"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Color values grid */}
                        <div className="px-5 py-4">
                            <p className="font-dm-sans uppercase tracking-widest text-text-muted mb-3" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>Color Values</p>

                            <ValueRow
                                label="HEX"
                                value={color.hex}
                                copyText={color.hex}
                                isCopied={copiedKey === `hex-${color.hex}`}
                                onCopy={() => copy(color.hex, `hex-${color.hex}`)}
                            />
                            <ValueRow
                                label="RGB"
                                value={`${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`}
                                copyText={`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`}
                                isCopied={copiedKey === `rgb-${color.hex}`}
                                onCopy={() => copy(`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`, `rgb-${color.hex}`)}
                            />
                            <ValueRow
                                label="HSV"
                                value={`${color.hsv.h}°, ${color.hsv.s}%, ${color.hsv.v}%`}
                            />
                            <ValueRow
                                label="LAB"
                                value={`L ${color.lab.L.toFixed(1)}, a ${color.lab.a.toFixed(1)}, b ${color.lab.b.toFixed(1)}`}
                            />
                            <ValueRow
                                label="CMYK"
                                value={`${color.cmyk.c}%, ${color.cmyk.m}%, ${color.cmyk.y}%, ${color.cmyk.k}%`}
                            />
                            <ValueRow
                                label="Temperature"
                                value={tempLabels[color.temperature]}
                            />
                        </div>

                        {/* Contrast ratios */}
                        <div className="px-5 pb-6">
                            <p className="font-dm-sans uppercase tracking-widest text-text-muted mb-3" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>Accessibility Contrast</p>
                            <div className="flex gap-4 p-4 rounded-card bg-bg-secondary">
                                <WCAGBadge ratio={color.contrastOnWhite} label="on White" />
                                <div className="w-px bg-border-color" />
                                <WCAGBadge ratio={color.contrastOnBlack} label="on Black" />
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default DetailPanel;
