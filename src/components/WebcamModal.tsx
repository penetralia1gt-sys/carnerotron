/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw } from 'lucide-react';

interface WebcamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (base64Img: string) => void;
}

export default function WebcamModal({ isOpen, onClose, onCapture }: WebcamModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    setLoading(true);
    setError(null);
    try {
      if (stream) {
        stopCamera();
      }
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 640 },
          facingMode: 'user'
        },
        audio: false
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error('Error accediendo a la cámara:', err);
      setError(
        'No se pudo acceder a la cámara. Por favor, asegúrate de dar los permisos necesarios o verifica que no esté siendo usada por otra aplicación.'
      );
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Obtenemos un recorte cuadrado del stream de video (centrado)
        const size = Math.min(video.videoWidth, video.videoHeight);
        const startX = (video.videoWidth - size) / 2;
        const startY = (video.videoHeight - size) / 2;
        
        canvas.width = 400;
        canvas.height = 400;
        
        ctx.drawImage(
          video,
          startX,
          startY,
          size,
          size, // origen recorte
          0,
          0,
          400,
          400 // destino lienzo
        );
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(dataUrl);
        stopCamera();
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Encabezado */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Capturar Foto de Perfil</h3>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido / Video Stream */}
        <div className="p-6 flex flex-col items-center justify-center bg-transparent">
          <div className="relative w-72 h-72 rounded-2xl overflow-hidden bg-slate-950/60 border-2 border-dashed border-white/15 flex items-center justify-center shadow-inner">
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-950/80 z-10">
                <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
                <p className="text-xs font-medium mt-3">Iniciando cámara...</p>
              </div>
            )}
            
            {error ? (
              <div className="p-5 text-center text-rose-400 text-xs font-medium leading-relaxed">
                {error}
                <button
                  onClick={startCamera}
                  className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all font-bold flex items-center gap-1.5 mx-auto cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-indigo-400" /> Reintentar
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover scale-x-[-1]" // Espejo para selfie natural
              />
            )}
            
            {/* Guía visual de encuadre */}
            {!error && !loading && (
              <div className="absolute inset-4 pointer-events-none border border-white/20 rounded-full flex items-center justify-center">
                <div className="w-full h-px bg-white/10" />
                <div className="h-full w-px bg-white/10 absolute" />
                <div className="absolute bottom-2 text-[10px] text-white/50 font-bold uppercase tracking-widest bg-black/60 px-2 py-0.5 rounded">
                  Encuadre de Rostro
                </div>
              </div>
            )}
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Acciones */}
        <div className="p-5 border-t border-white/10 bg-white/5 flex justify-between gap-3">
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="flex-1 py-2.5 text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
          >
            Cancelar
          </button>
          
          <button
            disabled={!!error || loading || !stream}
            onClick={capturePhoto}
            className="flex-1 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-505 hover:to-indigo-405 disabled:bg-white/5 disabled:text-slate-600 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <Camera className="w-4 h-4" /> Capturar Foto
          </button>
        </div>

      </div>
    </div>
  );
}
