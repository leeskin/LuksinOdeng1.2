
import React, { useState, useRef } from 'react';
import { Tone, GenerateParams } from '../types';

interface Props {
  onGenerate: (params: GenerateParams) => void;
  isLoading: boolean;
  statusMessage?: string;
}

const ProductInput: React.FC<Props> = ({ onGenerate, isLoading, statusMessage }) => {
  const [url, setUrl] = useState('');
  const [duration, setDuration] = useState(60);
  const [tone, setTone] = useState<Tone>(Tone.Minimal);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || isLoading) return;
    onGenerate({ 
      url, 
      durationSeconds: duration, 
      tone, 
      productImage: imagePreview || undefined 
    });
  };

  return (
    <div className="max-w-4xl mx-auto mb-32 px-4">
      <div className="luxury-surface p-10 md:p-16 rounded-[3rem]">
        <form onSubmit={handleSubmit} className="space-y-12">
          
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex-none h-6 w-6 rounded-full bg-white text-black text-[10px] font-black flex items-center justify-center">01</span>
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-zinc-400">รูปสินค้า / Visual Identity</label>
            </div>
            <div 
              onClick={() => !isLoading && fileInputRef.current?.click()}
              className={`relative group cursor-pointer aspect-video rounded-3xl border border-white/5 transition-all duration-700 overflow-hidden flex flex-col items-center justify-center ${
                imagePreview ? 'bg-black' : 'bg-white/[0.02] hover:bg-white/[0.04]'
              }`}
            >
              {imagePreview ? (
                <img src={imagePreview} className="w-full h-full object-contain" alt="Preview" />
              ) : (
                <div className="text-center p-8">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">คลิกเพื่ออัปโหลดรูป</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex-none h-6 w-6 rounded-full bg-white text-black text-[10px] font-black flex items-center justify-center">02</span>
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-zinc-400">ลิงก์สินค้า / Source URL</label>
            </div>
            <input
              type="url"
              placeholder="PASTE PRODUCT URL HERE"
              className="w-full glow-input rounded-2xl px-8 py-6 text-base text-white focus:outline-none placeholder:text-zinc-800"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-zinc-400">ความยาว: {duration}S</label>
              <input
                type="range" min="15" max="180" step="15"
                className="w-full h-px bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-6">
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-zinc-400">โทน / Tone</label>
              <select
                className="w-full glow-input rounded-2xl px-8 py-5 text-white focus:outline-none appearance-none cursor-pointer text-xs font-black uppercase"
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                disabled={isLoading}
              >
                {Object.values(Tone).map((t) => (
                  <option key={t} value={t} className="bg-zinc-950 text-white">{t}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !url}
            className={`satin-button w-full py-8 rounded-2xl text-[10px] transition-all ${
              isLoading ? 'opacity-50' : ''
            }`}
          >
            {isLoading ? (
              <span className="flex flex-col items-center gap-2">
                <span className="flex items-center gap-3">
                  <div className="h-4 w-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                  PROCESSING...
                </span>
                <span className="text-[8px] opacity-60 animate-pulse">{statusMessage}</span>
              </span>
            ) : "INITIATE PRODUCTION"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductInput;
