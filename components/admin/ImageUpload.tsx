"use client";

import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  currentImage?: string | null;
  onUpload: (file: File) => Promise<void>;
  onRemove?: () => Promise<void>;
  label: string;
  aspectRatio?: "square" | "wide";
  maxSizeMB?: number;
  size?: "small" | "medium" | "large";
}

export default function ImageUpload({
  currentImage,
  onUpload,
  onRemove,
  label,
  aspectRatio = "square",
  maxSizeMB = 5,
  size = "medium",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona un archivo de imagen válido");
      return;
    }

    // Validate file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`El archivo no puede superar ${maxSizeMB}MB`);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload
      await onUpload(file);
    } catch (err) {
      setError("Error al subir la imagen. Inténtalo de nuevo.");
      setPreview(currentImage || null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async () => {
    if (onRemove) {
      try {
        await onRemove();
        setPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } catch (err) {
        setError("Error al eliminar la imagen");
      }
    }
  };

  const aspectClass = aspectRatio === "square" ? "aspect-square" : "aspect-video";
  const sizeClasses = {
    small: "h-24 w-24",
    medium: "h-32 w-full",
    large: "h-48 w-full",
  };

  return (
    <div className="space-y-2">
      <label className="block font-body font-medium text-sm text-neutral-700 dark:text-neutral-300">
        {label}
      </label>
      
      <div className={`relative ${aspectClass} ${sizeClasses[size]} rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 overflow-hidden group hover:border-orange-500 transition-colors`}>
        {preview ? (
          <div className="relative w-full h-full">
            <img
              src={preview}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                title="Cambiar imagen"
              >
                <Upload className="h-4 w-4" />
              </button>
              {onRemove && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isUploading}
                  className="p-2 rounded-lg bg-red-500/80 hover:bg-red-600 text-white transition-colors"
                  title="Eliminar imagen"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full p-2 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            {isUploading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500" />
            ) : (
              <>
                <ImageIcon className="h-5 w-5 text-neutral-400 mb-1" />
                <p className="font-body text-xs text-neutral-600 dark:text-neutral-400 text-center">
                  Subir
                </p>
              </>
            )}
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={isUploading}
          className="hidden"
        />
      </div>

      {error && (
        <p className="font-body text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
