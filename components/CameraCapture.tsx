
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface CameraCaptureProps {
  onCapture: (imageDataUrl: string) => void;
  onClear: () => void;
  capturedImage: string | null;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClear, capturedImage }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access the camera. Please ensure you have given permission and are not using it elsewhere.");
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
  }, [stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (!capturedImage) {
        startCamera();
    } else {
        stopCamera();
    }
    // Cleanup function to stop camera when component unmounts
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturedImage]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="w-full flex flex-col items-center space-y-4">
      <div className="relative w-full max-w-lg aspect-video bg-slate-800 rounded-lg overflow-hidden border-2 border-slate-700">
        {capturedImage ? (
          <img src={capturedImage} alt="Captured problem" className="w-full h-full object-contain" />
        ) : (
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        )}
        <canvas ref={canvasRef} className="hidden" />
        {error && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 p-4 text-center text-red-400">{error}</div>}
      </div>
      <div className="flex space-x-4">
        {capturedImage ? (
          <button
            onClick={onClear}
            className="px-6 py-2 bg-yellow-600 text-white font-semibold rounded-lg shadow-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-75 transition-colors"
          >
            Retake Photo
          </button>
        ) : (
          <button
            onClick={handleCapture}
            disabled={!stream}
            className="px-6 py-2 bg-cyan-600 text-white font-semibold rounded-lg shadow-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-75 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            Capture
          </button>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;
