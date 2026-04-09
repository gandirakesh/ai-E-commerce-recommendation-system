import { useState, useEffect } from 'react';

const MAKEUP = {
  lip: {
    label: 'Lip Color',
    colors: [
      { hex:'#C8435A', name:'Rose Red'   },
      { hex:'#8B1A2F', name:'Deep Noir'  },
      { hex:'#E8856A', name:'Coral Glow' },
      { hex:'#B5344D', name:'Berry'      },
      { hex:'#6B2D3E', name:'Plum'       },
    ],
  },
  foundation: {
    label: 'Foundation',
    colors: [
      { hex:'#F5CBA7', name:'Porcelain' },
      { hex:'#E8B896', name:'Ivory'     },
      { hex:'#D4956A', name:'Sand'      },
      { hex:'#C07A4E', name:'Caramel'   },
      { hex:'#8B5A3A', name:'Espresso'  },
    ],
  },
  blush: {
    label: 'Blush',
    colors: [
      { hex:'#F4A7B9', name:'Petal' },
      { hex:'#E8847A', name:'Peach' },
      { hex:'#D4606A', name:'Flush' },
    ],
  },
};

function SwatchRow({ group, selected, onSelect }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div className="mb-5">
      <p className="text-[10px] tracking-[0.25em] uppercase text-gold/50 mb-3">{group.label}</p>
      <div className="flex gap-2.5 flex-wrap">
        {group.colors.map(({ hex, name }) => (
          <div key={hex} className="relative">
            <button
              onClick={() => onSelect(hex)}
              onMouseEnter={() => setHovered(hex)}
              onMouseLeave={() => setHovered(null)}
              className={`swatch-btn w-7 h-7 rounded-full cursor-none ${selected === hex ? 'active' : ''}`}
              style={{ background: hex }}
            />
            {hovered === hex && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 glass px-2 py-1
                              rounded-lg whitespace-nowrap text-[9px] text-cream/70
                              pointer-events-none z-10 fade-up">
                {name}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductPanel({ onCapture, onAnalyze, onMakeupChange }) {
  const [lip,        setLip]       = useState(MAKEUP.lip.colors[0].hex);
  const [foundation, setFoundation]= useState(MAKEUP.foundation.colors[0].hex);
  const [blush,      setBlush]     = useState(MAKEUP.blush.colors[1].hex);
  const [opacity,    setOpacity]   = useState(70);
  const [tab,        setTab]       = useState('colors');
  const [makeupOn,   setMakeupOn]  = useState(true);

  // Notify parent on mount so CameraPreview always has initial makeup state
  useEffect(() => {
    onMakeupChange?.({ lip, opacity, enabled: makeupOn });
  }, []); // eslint-disable-line

  const notify = (newLip, newOpacity) =>
    onMakeupChange?.({ lip: newLip, opacity: newOpacity, enabled: makeupOn });

  const handleLip = (c) => { setLip(c);     notify(c, opacity); };
  const handleOpa = (v) => { setOpacity(v); notify(lip, v);     };
  const handleToggle = () => {
    const next = !makeupOn;
    setMakeupOn(next);
    onMakeupChange?.({ lip, opacity, enabled: next });
  };

  return (
    <aside className="glass-strong rounded-2xl flex flex-col overflow-hidden" style={{ minHeight:'520px' }}>

      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-gold/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose glow-pulse" />
            <h2 className="font-serif text-lg font-normal text-gold">Makeup Studio</h2>
          </div>
          {/* Makeup toggle */}
          <button onClick={handleToggle}
            className={`w-10 h-5 rounded-full transition-all duration-300 relative cursor-none
                        ${makeupOn ? 'bg-rose' : 'bg-cream/10'}`}>
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full
                             transition-all duration-300 shadow-sm
                             ${makeupOn ? 'right-0.5' : 'left-0.5'}`} />
          </button>
        </div>
        <p className="text-[10px] tracking-widest uppercase text-cream/25 mt-1">Live virtual try-on</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gold/10">
        {['colors','settings'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-3 text-[10px] tracking-widest uppercase transition-all cursor-none
                        ${tab === t ? 'text-gold border-b border-gold' : 'text-cream/30 hover:text-cream/60'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 px-5 py-5 overflow-y-auto">
        {tab === 'colors' ? (
          <>
            <SwatchRow group={MAKEUP.lip}        selected={lip}        onSelect={handleLip}      />
            <SwatchRow group={MAKEUP.foundation} selected={foundation} onSelect={setFoundation}  />
            <SwatchRow group={MAKEUP.blush}      selected={blush}      onSelect={setBlush}        />
            <div className="mt-2">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] tracking-[0.25em] uppercase text-gold/50">Intensity</p>
                <span className="text-[11px] text-cream/60 glass px-2 py-0.5 rounded-full">{opacity}%</span>
              </div>
              <input type="range" min={10} max={100} value={opacity}
                onChange={e => handleOpa(Number(e.target.value))}
                className="w-full cursor-none" style={{ accentColor:'#C8748A' }} />
            </div>
          </>
        ) : (
          <div className="space-y-4">
            {[
              { label:'Smooth edges',    on:true  },
              { label:'Gloss effect',    on:false },
              { label:'Skin smoothing',  on:true  },
              { label:'Auto-track face', on:true  },
            ].map(({ label, on }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-cream/50 font-light">{label}</span>
                <div className={`w-9 h-5 rounded-full relative cursor-none ${on?'bg-rose':'bg-cream/10'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm
                                   transition-all ${on?'right-0.5':'left-0.5'}`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 pb-5 pt-3 border-t border-gold/10 flex flex-col gap-2.5">
        <button onClick={onCapture}
          className="btn-luxury w-full py-3.5 rounded-xl bg-rose text-white text-[11px]
                     tracking-[0.2em] uppercase flex items-center justify-center gap-2 cursor-none
                     border border-rose/30">
          <span>📸</span> Capture & Analyze
        </button>
        <button onClick={onAnalyze}
          className="btn-luxury hover-glow w-full py-3.5 rounded-xl border border-gold/30 text-gold
                     hover:bg-gold/5 text-[11px] tracking-[0.2em] uppercase flex items-center
                     justify-center gap-2 cursor-none transition-all duration-300">
          <span className="glow-pulse">✦</span> Deep Skin Scan
        </button>
      </div>
    </aside>
  );
}