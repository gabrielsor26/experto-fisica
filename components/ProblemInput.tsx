import React, { useState, useRef } from 'react';
import { Sparkles, Eraser, PlayCircle, Image as ImageIcon, X } from 'lucide-react';
import { ImageInput } from '../services/gemini';

interface ProblemInputProps {
  onSubmit: (text: string, image?: ImageInput) => void;
  isLoading: boolean;
}

const ProblemInput: React.FC<ProblemInputProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageData, setImageData] = useState<ImageInput | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setSelectedImage(result);
        // Extract base64 data and mime type
        const base64Data = result.split(',')[1];
        const mimeType = result.split(':')[1].split(';')[0];
        setImageData({
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImageData(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((text.trim() || imageData) && !isLoading) {
      onSubmit(text, imageData);
    }
  };

  const handleClear = () => {
    setText('');
    removeImage();
  };

  return (
    <div className="bg-slate-50 rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Sparkles className="text-yellow-500" size={20} />
        Ingresa el problema DECO
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="relative mb-4">
          <textarea
            className="w-full h-40 p-4 rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none text-slate-700 placeholder:text-slate-400 font-mono text-sm leading-relaxed"
            placeholder="Escribe el enunciado o sube una foto del problema..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
          />
          {text && !isLoading && (
            <button
              type="button"
              onClick={() => setText('')}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1 bg-white/80 rounded-full"
              title="Borrar texto"
            >
              <Eraser size={16} />
            </button>
          )}
        </div>

        {/* Image Preview Area */}
        {selectedImage && (
          <div className="mb-4 relative inline-block">
            <img 
              src={selectedImage} 
              alt="Problema subido" 
              className="h-32 rounded-lg border border-slate-200 object-cover shadow-sm"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center gap-2">
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
              id="image-upload"
            />
            <label 
              htmlFor="image-upload"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-600 bg-white hover:bg-slate-50 cursor-pointer transition-colors text-sm font-medium ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <ImageIcon size={18} />
              {selectedImage ? 'Cambiar Imagen' : 'Subir Imagen'}
            </label>
          </div>

          <div className="flex items-center gap-2">
             {/* Only show Clear All if there is content */}
            {(text || selectedImage) && !isLoading && (
                <button
                    type="button"
                    onClick={handleClear}
                    className="text-slate-500 hover:text-red-500 text-sm font-medium px-3 py-2 transition-colors"
                >
                    Limpiar todo
                </button>
            )}

            <button
              type="submit"
              disabled={(!text.trim() && !imageData) || isLoading}
              className={`
                flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-white transition-all
                ${(!text.trim() && !imageData) || isLoading 
                  ? 'bg-slate-300 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'}
              `}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Analizando...</span>
                </>
              ) : (
                <>
                  <PlayCircle size={18} />
                  <span>Resolver Problema</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProblemInput;