import React, { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { ImageFile } from '../types';

interface ImageUploaderProps {
  label: string;
  image: ImageFile | null;
  onImageChange: (image: ImageFile | null) => void;
  className?: string;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  label, 
  image, 
  onImageChange, 
  className = "",
  disabled = false
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange({
          file,
          previewUrl: URL.createObjectURL(file),
          base64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">{label}</span>
      
      <div 
        className={`
          relative border-2 border-dashed rounded-xl transition-all h-64 flex flex-col items-center justify-center overflow-hidden
          ${image 
            ? 'border-blue-500/50 bg-slate-800' 
            : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/50 bg-slate-800/20'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="hidden"
          disabled={disabled}
        />

        {image ? (
          <>
            <img 
              src={image.previewUrl} 
              alt={label} 
              className="w-full h-full object-contain p-2"
            />
            <button 
              onClick={handleClear}
              className="absolute top-2 right-2 p-1.5 bg-slate-900/80 rounded-full text-white hover:bg-red-500/80 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center text-slate-500 p-4 text-center">
            <Upload className="w-10 h-10 mb-3 text-slate-600" />
            <span className="text-sm font-medium">Click to upload image</span>
            <span className="text-xs text-slate-600 mt-1">JPG, PNG support</span>
          </div>
        )}
      </div>
    </div>
  );
};