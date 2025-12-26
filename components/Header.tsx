
import React, { useState, useEffect } from 'react';

interface Props {
  onOpenSettings: () => void;
}

const Header: React.FC<Props> = ({ onOpenSettings }) => {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    const checkKey = () => {
      const savedKey = localStorage.getItem('gemini_api_key');
      setHasKey(!!savedKey && savedKey.trim().length > 0);
    };
    checkKey();
    const interval = setInterval(checkKey, 2000);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="relative">
      {/* Dynamic Navigation Bar */}
      <nav className={`fixed top-0 left-0 right-0 z-[150] transition-all duration-700 h-24 flex items-center justify-between px-8 md:px-20 ${
        scrolled ? 'bg-black/80 backdrop-blur-3xl border-b border-white/5' : 'bg-transparent'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`h-2.5 w-2.5 rounded-full transition-all duration-1000 ${hasKey ? 'bg-amber-500 shadow-[0_0_15px_rgba(212,175,55,1)] animate-pulse' : 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}></div>
          <div className="hidden sm:block">
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-400 block leading-none">สถานะระบบ</span>
            <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">{hasKey ? 'Engine Connected' : 'ยังไม่ได้เชื่อมต่อ Key'}</span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <button 
            onClick={onOpenSettings}
            className="group flex items-center gap-4 px-6 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white hover:border-white transition-all duration-500"
          >
            <span className="text-[9px] font-black text-zinc-400 group-hover:text-black uppercase tracking-widest hidden md:block transition-colors">การตั้งค่า / Settings</span>
            <svg className="w-4 h-4 text-zinc-400 group-hover:text-black transition-all group-hover:rotate-90 duration-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Luxury Hero Branding */}
      <header className="pt-40 pb-24 md:pt-60 md:pb-40 text-center px-4 relative">
        {/* Glow behind title */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-32 bg-amber-500/10 blur-[100px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full border border-white/5 bg-white/5 backdrop-blur-xl mb-14 animate-in fade-in zoom-in duration-1000">
           <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_#d4af37]"></div>
           <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-300">Bring Your Own Key Edition</span>
        </div>
        
        <div className="space-y-12">
          <h1 className="text-6xl md:text-[9.5rem] leading-[0.8] brand-title filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
            ฟาร์มคลิป<br/>
            <span className="gold-highlight drop-shadow-[0_0_30px_rgba(212,175,55,0.3)]">ลูกชิ้นโอเด้ง 1.0</span>
          </h1>
          
          <div className="flex flex-col items-center gap-6">
            <div className="h-px w-40 bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
            <p className="text-zinc-500 text-[11px] md:text-sm font-black uppercase tracking-[0.7em] whitespace-nowrap opacity-60">
              The Sovereign Of Script Engineering
            </p>
          </div>
        </div>
      </header>
    </div>
  );
};

export default Header;
