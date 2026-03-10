/**
 * components/UploadZone.tsx
 *
 * Zone A — Image input area supporting:
 * 1. Drag-and-drop upload (via react-dropzone)
 * 2. Click-to-browse file picker
 * 3. Camera capture mode (MediaDevices API)
 *
 * Visual spec from 04_Frontend_Guidelines.pdf:
 * - Dashed border (#CCCCCC, 1.5px, border-radius: 12px)
 * - Hover: border → #1A1A2E
 * - Drag-over: background fills to #F5F5F5, border solid
 *
 * Error states from 02_App_Flow.pdf — Section 5
 */

import { useCallback, useRef, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

interface UploadZoneProps {
    imageUrl: string | null;
    onImageFile: (file: File) => void;
    onReset: () => void;
    error: string | null;
    isLoading: boolean;
}

const UploadZone = ({ imageUrl, onImageFile, onReset, error, isLoading }: UploadZoneProps) => {
    const [cameraMode, setCameraMode] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Start camera stream
    const startCamera = useCallback(async () => {
        setCameraError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play();
            }
            setCameraMode(true);
        } catch {
            setCameraError('Camera access was denied. Try uploading an image instead.');
        }
    }, []);

    // Stop camera stream
    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCameraMode(false);
        setCameraError(null);
    }, []);

    // Capture still frame from camera
    const captureFrame = useCallback(() => {
        const video = videoRef.current;
        if (!video) return;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')!.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
                stopCamera();
                onImageFile(file);
            }
        }, 'image/jpeg', 0.92);
    }, [stopCamera, onImageFile]);

    // Handle drag-and-drop (acceptedFiles, rejectedFiles, dropEvent)
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles[0]) onImageFile(acceptedFiles[0]);
    }, [onImageFile]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.heic'] },
        maxFiles: 1,
        noClick: cameraMode,
        disabled: cameraMode,
    });

    // Cleanup on unmount
    useEffect(() => () => stopCamera(), [stopCamera]);

    // If camera mode, show viewfinder
    if (cameraMode) {
        return (
            <section className="rounded-card overflow-hidden bg-black relative" aria-label="Camera viewfinder">
                <video ref={videoRef} autoPlay playsInline muted className="w-full object-cover" style={{ maxHeight: '320px' }} />
                {cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/90 p-4">
                        <p className="font-dm-sans text-error text-center" style={{ fontSize: '15px' }}>{cameraError}</p>
                    </div>
                )}
                <div className="flex gap-3 p-4 bg-white border-t border-border-color">
                    <button
                        id="btn-capture"
                        onClick={captureFrame}
                        className="flex-1 py-3 rounded-card bg-text-primary text-white font-dm-sans font-medium transition-transform active:scale-95"
                        style={{ fontSize: '15px' }}
                    >
                        ⚬ Capture
                    </button>
                    <button
                        id="btn-cancel-camera"
                        onClick={stopCamera}
                        className="px-4 py-3 rounded-card border border-border-color font-dm-sans text-text-secondary transition-colors hover:border-text-primary"
                        style={{ fontSize: '15px' }}
                    >
                        Cancel
                    </button>
                </div>
            </section>
        );
    }

    // If image is loaded, show thumbnail with reset
    if (imageUrl) {
        return (
            <section className="relative rounded-card overflow-hidden shadow-card" aria-label="Uploaded image preview">
                <img src={imageUrl} alt="Uploaded image" className="w-full object-cover" style={{ maxHeight: '280px' }} />
                <button
                    id="btn-try-another"
                    onClick={onReset}
                    className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm font-dm-sans font-medium text-text-primary shadow-card transition-all hover:bg-white active:scale-95"
                    style={{ fontSize: '13px' }}
                >
                    ✕ Try Another Image
                </button>
            </section>
        );
    }

    // Default: upload zone
    return (
        <section aria-label="Upload image zone">
            <div
                {...getRootProps()}
                id="upload-zone"
                className={`
          rounded-card p-8 text-center cursor-pointer transition-all select-none
          ${isDragActive
                        ? 'bg-bg-secondary border-solid border-text-primary'
                        : 'bg-bg-primary border-border-color hover:border-text-primary'}
        `}
                style={{
                    border: isDragActive ? '1.5px solid #1A1A2E' : '1.5px dashed #CCCCCC',
                }}
            >
                <input {...getInputProps()} id="file-input" aria-label="Upload image file" />
                <div className="flex flex-col items-center gap-3">
                    {/* Upload icon */}
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                        <path d="M20 8L20 26M20 8L14 14M20 8L26 14" stroke="#888888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M8 30H32" stroke="#888888" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <p className="font-dm-sans font-medium text-text-primary" style={{ fontSize: '15px' }}>
                        {isDragActive ? 'Drop your image here' : 'Upload Image'}
                    </p>
                    <p className="font-dm-sans text-text-muted" style={{ fontSize: '13px' }}>
                        Drag & drop or click to browse · JPEG, PNG, WEBP, HEIC
                    </p>
                </div>
            </div>

            {/* Camera option */}
            <div className="mt-3 text-center">
                <button
                    id="btn-use-camera"
                    onClick={startCamera}
                    disabled={isLoading}
                    className="font-dm-sans text-text-secondary underline underline-offset-2 transition-colors hover:text-text-primary disabled:opacity-40"
                    style={{ fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                    📷 Use Camera Instead
                </button>
            </div>

            {/* Error message */}
            {(error || cameraError) && (
                <p className="mt-3 font-dm-sans text-error text-center" style={{ fontSize: '14px' }} role="alert">
                    {error || cameraError}
                </p>
            )}
        </section>
    );
};

export default UploadZone;
