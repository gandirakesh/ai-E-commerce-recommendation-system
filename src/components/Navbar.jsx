import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const NAV_LINKS = ['Try On','Skin Analysis','Products','Dashboard'];

export default function Navbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500
                     ${scrolled ? 'py-3 glass' : 'py-5 bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        <button onClick={() => navigate('/')} className="group flex items-center gap-1 cursor-none">
          <span className="font-serif text-2xl font-normal tracking-[0.15em] text-gold">GLAM</span>
          <span className="font-serif text-2xl italic text-rose">AI</span>
          <span className="w-1.5 h-1.5 rounded-full bg-rose ml-0.5 glow-pulse" />
        </button>

        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map(l => (
            <button key={l} onClick={() => navigate('/camera')}
              className="group relative text-[11px] tracking-[0.2em] uppercase font-light
                         text-cream/50 hover:text-cream transition-colors duration-300 cursor-none">
              {l}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold
                               group-hover:w-full transition-all duration-300" />
            </button>
          ))}
        </div>

        <button onClick={() => navigate('/camera')}
          className="btn-luxury hidden md:flex items-center gap-2 text-[11px] tracking-[0.2em]
                     uppercase bg-rose text-white px-6 py-2.5 rounded-full cursor-none
                     border border-rose/50">
          <span className="w-1.5 h-1.5 rounded-full bg-white/70 blink" />
          Open Studio
        </button>

        <button onClick={() => setOpen(!open)}
          className="md:hidden flex flex-col gap-1.5 p-2 cursor-none">
          <span className={`w-6 h-px bg-cream transition-all ${open?'rotate-45 translate-y-2':''}`}/>
          <span className={`w-4 h-px bg-cream/60 transition-all ${open?'opacity-0':''}`}/>
          <span className={`w-6 h-px bg-cream transition-all ${open?'-rotate-45 -translate-y-2':''}`}/>
        </button>
      </div>

      {open && (
        <div className="md:hidden glass-strong mx-4 mt-3 rounded-2xl p-6 flex flex-col gap-4">
          {NAV_LINKS.map(l => (
            <button key={l} onClick={() => { navigate('/camera'); setOpen(false); }}
              className="text-left text-sm tracking-widest uppercase text-cream/60
                         hover:text-gold transition-colors cursor-none">{l}</button>
          ))}
          <button onClick={() => { navigate('/camera'); setOpen(false); }}
            className="btn-luxury mt-2 text-xs tracking-widest uppercase
                       bg-rose text-white px-6 py-3 rounded-full cursor-none">
            Open Studio
          </button>
        </div>
      )}
    </nav>
  );
}