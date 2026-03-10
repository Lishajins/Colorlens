/**
 * components/ColorSwatch.tsx
 *
 * The dominant color result swatch strip (Zone B).
 *
 * Visual spec from 04_Frontend_Guidelines.pdf:
 * - Full-width, height 72px, border-radius 8px
 * - Text overlay: shade name (left) + hex code (right)
 * - Text auto-contrasted (white or #1A1A2E) based on background
 * - Tap copies hex to clipboard with brief confirmation
 *
 * Animation from 04_Frontend_Guidelines.pdf:
 * - Result fade-in: opacity 0→1, translateY 8px→0, 250ms
 * - Swatch tap: scale(0.96) feedback
 * - Copy: hex text briefly turns #2E7D32 for 1.2s
 */

import { motion } from 'framer-motion';
import { getAutoTextColor } from '../lib/colorUtils';
import { useClipboard } from '../hooks/useClipboard';
import type { DetectedColor } from '../types/color';

interface ColorSwatchProps {
    color: DetectedColor;
    height?: number;
    showHex?: boolean;
}

const ColorSwatch = ({ color, height = 72, showHex = true }: ColorSwatchProps) => {
    const { copiedKey, copy } = useClipboard();
    const textColor = getAutoTextColor(color.hex);
    const isCopied = copiedKey === color.hex;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full relative overflow-hidden cursor-pointer select-none"
            style={{
                backgroundColor: color.hex,
                height: `${height}px`,
                borderRadius: '8px',
            }}
            onClick={() => copy(color.hex, color.hex)}
            whileTap={{ scale: 0.97 }}
            role="button"
            aria-label={`Color swatch: ${color.shadeName}, ${color.hex}. Click to copy hex code.`}
            id={`swatch-${color.hex.replace('#', '')}`}
        >
            {showHex && (
                <div className="absolute inset-0 flex items-center justify-between px-4">
                    <span
                        className="font-playfair font-bold"
                        style={{
                            color: textColor,
                            fontSize: 'clamp(16px, 3vw, 20px)',
                            opacity: 0.95,
                        }}
                    >
                        {color.shadeName}
                    </span>
                    <span
                        className="font-dm-mono transition-colors duration-300"
                        style={{
                            color: isCopied ? '#2E7D32' : textColor,
                            fontSize: '14px',
                            opacity: 0.85,
                        }}
                    >
                        {isCopied ? '✓ Copied' : color.hex}
                    </span>
                </div>
            )}
        </motion.div>
    );
};

export default ColorSwatch;
