/**
 * hooks/useClipboard.ts
 *
 * Reusable hook for copying text to clipboard with visual confirmation feedback.
 * Shows green confirmation for 1.2 seconds (per Frontend Guidelines doc).
 */

import { useState, useCallback } from 'react';

interface UseClipboardReturn {
    copiedKey: string | null;
    copy: (text: string, key: string) => void;
}

export function useClipboard(): UseClipboardReturn {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copy = useCallback((text: string, key: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 1200);
        }).catch(() => {
            // Fallback for older browsers
            const el = document.createElement('textarea');
            el.value = text;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 1200);
        });
    }, []);

    return { copiedKey, copy };
}
