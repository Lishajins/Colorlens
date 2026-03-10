/**
 * components/PaletteGenerator.tsx
 *
 * Zone C — Color Palette Generator module.
 *
 * Behavior from 02_App_Flow.pdf — Steps 4–6:
 * - CTA card always visible after image loaded: "Generate Color Palette"
 * - Tapping expands Zone C (height animation 300ms ease-out)
 * - Shows 5 color swatches in horizontal scroll (mobile) / 5-col grid (desktop)
 * - Each swatch: color block, shade name, hex code, dominance bar (3px)
 * - Tap any swatch → opens detail panel
 * - 'Copy All Hex Codes' → comma-separated hex list
 * - 'Download Palette' → generates PNG of palette
 *
 * Visual spec from 04_Frontend_Guidelines.pdf — 6.3 Palette Row:
 * - Swatch height: 56px
 * - Min width 80px (mobile), 120px (desktop)
 * - Dominance bar: 3px line below swatch, width ∝ %
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PaletteColor } from '../types/color';
import { getAutoTextColor } from '../lib/colorUtils';
import { useClipboard } from '../hooks/useClipboard';
import DetailPanel from './DetailPanel';

interface PaletteGeneratorProps {
    palette: PaletteColor[];
    isExpanded: boolean;
    onToggle: () => void;
}

interface PaletteSwatchProps {
    color: PaletteColor;
    onClick: () => void;
    copiedKey: string | null;
    onCopy: (text: string, key: string) => void;
}

const PaletteSwatch = ({ color, onClick, copiedKey, onCopy }: PaletteSwatchProps) => {
    const textColor = getAutoTextColor(color.hex);
    const isCopied = copiedKey === `pal-${color.hex}`;

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onClick();
    };

    const handleHexCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        onCopy(color.hex, `pal-${color.hex}`);
    };

    return (
        <motion.div
            className="flex flex-col min-w-0"
            style={{ minWidth: '80px', flex: '1 1 80px' }}
            whileTap={{ scale: 0.96 }}
        >
            {/* Color block */}
            <div
                id={`palette-swatch-${color.hex.replace('#', '')}`}
                className="w-full rounded-swatch relative cursor-pointer overflow-hidden"
                style={{
                    backgroundColor: color.hex,
                    height: '56px',
                }}
                onClick={handleClick}
                role="button"
                aria-label={`Palette color: ${color.shadeName}. Click for details.`}
            >
                {/* Percentage label */}
                <span
                    className="absolute bottom-1 right-1.5 font-dm-sans"
                    style={{ color: textColor, fontSize: '10px', opacity: 0.8 }}
                >
                    {color.dominancePercent.toFixed(0)}%
                </span>
            </div>

            {/* Dominance bar (3px) */}
            <div className="w-full bg-border-color rounded-full" style={{ height: '3px', marginTop: '4px' }}>
                <div
                    className="rounded-full transition-all duration-500"
                    style={{ width: `${color.dominancePercent}%`, height: '3px', backgroundColor: color.hex }}
                />
            </div>

            {/* Shade name */}
            <p
                className="font-dm-sans text-text-primary mt-1.5 truncate"
                style={{ fontSize: '11px', lineHeight: '1.3' }}
                title={color.shadeName}
            >
                {color.shadeName}
            </p>

            {/* Hex code — copyable */}
            <button
                className="font-dm-mono transition-colors duration-300 text-left truncate"
                style={{
                    fontSize: '10px',
                    color: isCopied ? '#2E7D32' : '#888888',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                }}
                onClick={handleHexCopy}
                aria-label={`Copy hex code ${color.hex}`}
            >
                {isCopied ? '✓ Copied' : color.hex}
            </button>
        </motion.div>
    );
};

/** Download palette colors as a PNG image */
function downloadPalette(palette: PaletteColor[]) {
    const W = 120 * palette.length;
    const H = 160;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    palette.forEach((color, i) => {
        const x = i * 120;
        ctx.fillStyle = color.hex;
        ctx.fillRect(x, 0, 120, H - 40);

        // Text
        ctx.fillStyle = '#1A1A2E';
        ctx.font = '11px monospace';
        ctx.fillText(color.hex, x + 8, H - 24);
        ctx.font = '10px sans-serif';
        ctx.fillStyle = '#555555';
        const name = color.shadeName.length > 14 ? color.shadeName.slice(0, 13) + '…' : color.shadeName;
        ctx.fillText(name, x + 8, H - 10);
    });

    // White background for text area
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, H - 40, W, 40);
    palette.forEach((color, i) => {
        const x = i * 120;
        ctx.fillStyle = '#1A1A2E';
        ctx.font = '11px monospace';
        ctx.fillText(color.hex, x + 8, H - 24);
        ctx.font = '10px sans-serif';
        ctx.fillStyle = '#555555';
        const name = color.shadeName.length > 14 ? color.shadeName.slice(0, 13) + '…' : color.shadeName;
        ctx.fillText(name, x + 8, H - 10);
    });

    const link = document.createElement('a');
    link.download = 'colorlens-palette.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

const PaletteGenerator = ({ palette, isExpanded, onToggle }: PaletteGeneratorProps) => {
    const [selectedColor, setSelectedColor] = useState<PaletteColor | null>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const { copiedKey, copy } = useClipboard();

    const handleSwatchClick = useCallback((color: PaletteColor) => {
        setSelectedColor(color);
        setDetailOpen(true);
    }, []);

    const allHexCodes = palette.map((c) => c.hex).join(', ');

    return (
        <>
            {/* CTA card */}
            <div className="rounded-card bg-bg-secondary shadow-card overflow-hidden">
                <button
                    id="btn-generate-palette"
                    onClick={onToggle}
                    className="w-full px-5 py-4 flex items-center justify-between text-left transition-colors hover:bg-bg-secondary/80 active:scale-[0.99]"
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    aria-expanded={isExpanded}
                    aria-controls="palette-zone"
                >
                    <div>
                        <p className="font-dm-sans font-medium text-text-primary" style={{ fontSize: '15px' }}>
                            Generate Color Palette
                        </p>
                        <p className="font-dm-sans text-text-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
                            Extract 5 dominant colors from this image
                        </p>
                    </div>
                    <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-text-muted text-lg leading-none"
                        aria-hidden="true"
                    >
                        ↓
                    </motion.span>
                </button>

                {/* Expandable palette zone */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            id="palette-zone"
                            key="palette-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="overflow-hidden"
                        >
                            <div className="px-5 pb-5 space-y-4">
                                <div className="w-full h-px bg-border-color" />

                                {/* Palette swatches */}
                                <div
                                    className="flex gap-3 overflow-x-auto pb-1"
                                    style={{ scrollbarWidth: 'none' }}
                                    role="list"
                                    aria-label="Color palette"
                                >
                                    {palette.map((color) => (
                                        <PaletteSwatch
                                            key={color.hex}
                                            color={color}
                                            onClick={() => handleSwatchClick(color)}
                                            copiedKey={copiedKey}
                                            onCopy={copy}
                                        />
                                    ))}
                                </div>

                                {/* Action buttons */}
                                <div className="flex gap-2">
                                    <button
                                        id="btn-copy-all-hex"
                                        onClick={() => copy(allHexCodes, 'all-palette-hex')}
                                        className="flex-1 py-2.5 rounded-card border font-dm-sans font-medium transition-all hover:border-text-primary hover:text-text-primary active:scale-95"
                                        style={{
                                            fontSize: '13px',
                                            borderColor: '#E0E0E0',
                                            color: copiedKey === 'all-palette-hex' ? '#2E7D32' : '#555555',
                                            background: 'none',
                                        }}
                                    >
                                        {copiedKey === 'all-palette-hex' ? '✓ Copied All' : '⎘ Copy All Hex'}
                                    </button>
                                    <button
                                        id="btn-download-palette"
                                        onClick={() => downloadPalette(palette)}
                                        className="flex-1 py-2.5 rounded-card bg-text-primary text-white font-dm-sans font-medium transition-all hover:opacity-90 active:scale-95"
                                        style={{ fontSize: '13px' }}
                                    >
                                        ↓ Download PNG
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Detail panel for selected palette color */}
            <DetailPanel
                color={selectedColor}
                isOpen={detailOpen}
                onClose={() => setDetailOpen(false)}
            />
        </>
    );
};

export default PaletteGenerator;
