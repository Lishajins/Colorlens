/**
 * components/LoadingSpinner.tsx
 *
 * Processing spinner shown in Zone B while analysis runs.
 * Simple, non-looping visual — just a rotating ring.
 *
 * Reference: 02_App_Flow.pdf — Step 2a: "Processing spinner appears in Zone B"
 */

const LoadingSpinner = () => {
    return (
        <div className="flex flex-col items-center justify-center py-10 gap-4" role="status" aria-label="Analyzing image">
            <div
                className="w-10 h-10 rounded-full border-2 border-border-color border-t-text-primary animate-spin"
                aria-hidden="true"
            />
            <p className="font-dm-sans text-text-muted" style={{ fontSize: '14px' }}>
                Analyzing colors…
            </p>
        </div>
    );
};

export default LoadingSpinner;
