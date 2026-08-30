"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export function BarcodeScanner({
  onDetected,
  onClose,
}: {
  onDetected: (code: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      return "Este navegador não suporta acesso à câmera.";
    }
    if (!window.isSecureContext) {
      return "A câmera só pode ser usada em conexões seguras (HTTPS) ou em localhost.";
    }
    return null;
  });

  useEffect(() => {
    if (error) return;

    const reader = new BrowserMultiFormatReader();
    const controlsPromise = reader
      .decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
        if (result) {
          onDetected(result.getText());
        }
      })
      .catch(() => {
        setError(
          "Não foi possível acessar a câmera. Verifique as permissões do navegador."
        );
        return null;
      });

    return () => {
      controlsPromise.then((controls) => controls?.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl overflow-hidden w-full max-w-md">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">
            Escanear código de barras
          </h3>
          <button
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            Fechar
          </button>
        </div>
        <div className="relative bg-black aspect-square">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white text-sm">
              {error}
            </div>
          ) : (
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              muted
              playsInline
            />
          )}
          {!error && (
            <div className="absolute inset-8 border-2 border-emerald-400 rounded-xl pointer-events-none" />
          )}
        </div>
        <p className="p-4 text-sm text-gray-500 text-center">
          Aponte a câmera para o código de barras do produto.
        </p>
      </div>
    </div>
  );
}
