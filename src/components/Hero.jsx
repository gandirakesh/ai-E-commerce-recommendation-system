import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const STATS = [
  { value:'468', label:'Face Points'  },
  { value:'12',  label:'Makeup Looks' },
  { value:'98%', label:'Accuracy'     },
];

export default function Hero() {
  const navigate = useNavigate();
  const [on, setOn] = useState(false);
  useEffect(() => { setTimeout(() => setOn(true), 100); }, []);

  const t = (delay) =>
    `transition-all duration-700 ${on ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} delay-[${delay}ms]`;

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      <div className="absolute inset-0 bg-noir" />
      <div className="absolute inset-0"
        style={{ background:'radial-gradient(ellipse 80% 60% at 65% 40%, rgba(200,116,138,0.12) 0%, transparent 65%)' }} />
      <div className="absolute inset-0"
        style={{ background:'radial-gradient(ellipse 50% 50% at 20% 70%, rgba(201,169,110,0.08) 0%, transparent 60%)' }} />

      <div className="absolute top-0 left-1/2 w-px h-32 bg-gradient-to-b from-transparent to-gold/20" />
      <div className="absolute bottom-0 left-1/4 w-px h-24 bg-gradient-to-t from-transparent to-rose/20" />

      <div className="relative z-10 max-w-7xl mx-auto px-8 pt-28 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className={t(0)}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-rose pulse-ring" />
              <span className="text-[10px] tracking-[0.25em] uppercase text-gold">AI Beauty Studio</span>
            </div>
          </div>

          <h1 className={`font-serif mb-6 leading-[1.05] ${t(100)}`}>
            <span className="block text-[clamp(3rem,6vw,5.5rem)] font-normal text-cream">Your Face.</span>
            <span className="block text-[clamp(3rem,6vw,5.5rem)] font-normal italic shimmer-text">Your Canvas.</span>
            <span className="block text-[clamp(3rem,6vw,5.5rem)] font-normal text-cream/40">Our AI.</span>
          </h1>

          <p className={`text-cream/50 text-base leading-relaxed max-w-md mb-10 font-light ${t(200)}`}>
            Real-time virtual makeup try-on with AI skin analysis.
            See yourself in any look — before you ever open a product.
          </p>

          <div className={`flex items-center gap-4 flex-wrap mb-14 ${t(300)}`}>
            <button onClick={() => navigate('/camera')}
              className="btn-luxury group flex items-center gap-3 bg-rose text-white
                         text-[11px] tracking-[0.2em] uppercase px-8 py-4 rounded-full
                         border border-rose/30 cursor-none">
              <span className="w-2 h-2 rounded-full bg-white blink" />
              Open Camera
              <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
            <button className="hover-glow group flex items-center gap-2 text-[11px] tracking-[0.2em]
                               uppercase border border-cream/15 text-cream/50 hover:text-gold
                               px-8 py-4 rounded-full transition-all duration-300 cursor-none">
              View Looks
              <span className="w-4 h-px bg-current group-hover:w-6 transition-all duration-300" />
            </button>
          </div>

          <div className={`flex items-center gap-8 ${t(500)}`}>
            {STATS.map(({ value, label }) => (
              <div key={label}>
                <div className="font-serif text-2xl text-gold">{value}</div>
                <div className="text-[10px] tracking-widest uppercase text-cream/30 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={`hidden lg:flex justify-center ${t(300)}`}>
          <div className="relative w-80 h-[520px]">
            <div className="w-full h-full glass-strong rounded-[2rem] overflow-hidden relative">
              <div className="absolute inset-x-0 top-0 h-2/3 flex items-center justify-center"
                style={{ background:'radial-gradient(circle at 50% 40%, rgba(200,116,138,0.15), transparent 70%)' }}>
                <div className="relative">
                  <div className="w-40 h-52 rounded-[50%_50%_45%_45%] border border-rose/25
                                  bg-rose/5 flex items-center justify-center relative overflow-hidden">
                    <div className="text-6xl">🎭</div>
                    <div className="scan-line" />
                    {[[32,28],[32,72],[42,50],[65,35],[65,65],[75,50]].map(([t2,l],i) => (
                      <div key={i} className="absolute w-1.5 h-1.5 rounded-full bg-rose/70 blink"
                        style={{ top:`${t2}%`, left:`${l}%`, animationDelay:`${i*0.3}s` }} />
                    ))}
                  </div>
                  <div className="absolute -inset-4 rounded-full border border-dashed border-gold/15 spin-slow" />
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5"
                style={{ background:'linear-gradient(to top, rgba(16,13,20,0.95), transparent)' }}>
                <div className="text-[10px] tracking-widest uppercase text-gold/60 mb-3">Analysis Result</div>
                {[
                  { label:'Skin Tone', value:'Warm Medium', dot:'#C07A4E' },
                  { label:'Hydration', value:'82%', pct:82 },
                  { label:'Clarity',   value:'Excellent', dot:'#4CAF82' },
                ].map(({ label, value, dot, pct }) => (
                  <div key={label} className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] text-cream/40">{label}</span>
                    {pct ? (
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1 rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-rose" style={{ width:`${pct}%` }} />
                        </div>
                        <span className="text-[11px] text-cream/70">{value}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background:dot }} />
                        <span className="text-[11px] text-cream/70">{value}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -right-6 top-1/4 glass rounded-xl p-3 float" style={{ animationDelay:'1s' }}>
              <div className="text-[9px] tracking-widest uppercase text-gold/60 mb-2">Lip Color</div>
              <div className="flex gap-1.5">
                {['#C8435A','#8B1A2F','#E8856A'].map(c => (
                  <div key={c} className="w-4 h-4 rounded-full" style={{ background:c }} />
                ))}
              </div>
            </div>
            <div className="absolute -left-8 bottom-1/3 glass rounded-xl px-3 py-2 float" style={{ animationDelay:'2s' }}>
              <div className="text-[9px] tracking-widest uppercase text-green-400/70">✦ Face Detected</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[9px] tracking-[0.3em] uppercase text-cream/20">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-cream/20 to-transparent" />
      </div>
    </section>
  );
}