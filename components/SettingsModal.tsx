
import React, { useState, useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
  }, [isOpen]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      alert('กรุณากรอก API Key ก่อนบันทึก');
      return;
    }
    localStorage.setItem('gemini_api_key', apiKey.trim());
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl animate-in fade-in duration-500" onClick={onClose}></div>
      
      <div className="relative w-full max-w-xl luxury-surface rounded-[3.5rem] p-12 md:p-16 overflow-hidden animate-in zoom-in-95 duration-500">
        {/* Ambient Light */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-amber-500/10 blur-[100px] pointer-events-none"></div>
        
        <div className="space-y-10 relative z-10">
          <div className="flex justify-between items-center">
             <div className="space-y-1">
               <h2 className="text-2xl font-black gold-highlight uppercase tracking-widest">การตั้งค่าระบบ</h2>
               <p className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-500">Master Intelligence Configuration</p>
             </div>
             <button onClick={onClose} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
          </div>

          <div className="space-y-8">
            <div className="space-y-6">
               <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 block ml-2">
                 Gemini API Key
               </label>
               <div className="relative group">
                 <input 
                   type="password"
                   placeholder="Enter your API key here..."
                   className="w-full glow-input rounded-2xl px-8 py-5 text-sm font-mono tracking-widest bg-white/[0.02] border border-white/5 focus:border-amber-500/50 transition-all outline-none"
                   value={apiKey}
                   onChange={(e) => setApiKey(e.target.value)}
                 />
                 <div className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-800 group-focus-within:text-amber-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                 </div>
               </div>
               <p className="text-[9px] text-zinc-500 leading-relaxed px-2">
                 * API Key จะถูกบันทึกไว้ใน Browser ของคุณเท่านั้น เพื่อความปลอดภัยสูงสุด
               </p>
            </div>

            <button 
              onClick={handleSave}
              className={`satin-button w-full py-6 rounded-2xl text-[10px] uppercase tracking-[0.3em] font-black transition-all duration-700 ${isSaved ? 'bg-amber-500 text-black' : ''}`}
            >
              {isSaved ? 'บันทึกสำเร็จ' : 'บันทึกการตั้งค่า'}
            </button>
          </div>

          <div className="pt-8 border-t border-white/5">
             <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-[0.4em] text-zinc-800">
               <span>Secure Cloud Link</span>
               <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-amber-500/50 hover:text-amber-500 transition-colors">Get API Key</a>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
