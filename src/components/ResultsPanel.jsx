export default function ResultsPanel({ results, loading }) {
  if (loading) {
    return (
      <div className="glass-strong rounded-2xl p-6 flex flex-col items-center justify-center gap-4"
        style={{ minHeight:'300px' }}>
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border border-rose/20" />
          <div className="absolute inset-0 rounded-full border-t border-rose animate-spin" />
        </div>
        <p className="text-[11px] tracking-widest uppercase text-cream/40">Analyzing skin…</p>
      </div>
    );
  }

  if (!results) return null;

  const { skin_tone, tone_category, acne_count, acne_severity,
          recommendations, confidence, error } = results;

  if (error) {
    return (
      <div className="glass-strong rounded-2xl p-6">
        <p className="text-rose/80 text-sm">{error}</p>
      </div>
    );
  }

  const severityColor = {
    none:     '#4ade80',
    mild:     '#facc15',
    moderate: '#fb923c',
    severe:   '#f87171',
  };

  const bars = [
    { label:'Confidence',  value: Math.round(confidence * 100), color: '#C9A96E' },
    { label:'Skin Clarity', value: Math.max(0, 100 - acne_count * 10), color: '#C8748A' },
  ];

  return (
    <div className="glass-strong rounded-2xl overflow-hidden fade-up">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-gold/10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-gold glow-pulse">✦</span>
          <h3 className="font-serif text-lg text-gold">Skin Analysis</h3>
        </div>
        <p className="text-[10px] tracking-widest uppercase text-cream/25">AI-powered results</p>
      </div>

      <div className="p-5 space-y-5">
        {/* Skin tone */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-gold/30 flex-shrink-0"
            style={{ background: skin_tone ? `rgb(${skin_tone.join(',')})` : '#C07A4E' }} />
          <div>
            <p className="text-[10px] tracking-widest uppercase text-cream/30">Skin Tone</p>
            <p className="text-sm text-cream font-light capitalize">{tone_category || 'Warm Medium'}</p>
          </div>
        </div>

        {/* Acne */}
        <div className="glass rounded-xl p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] tracking-widest uppercase text-cream/30">Acne</p>
            <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full"
              style={{ color: severityColor[acne_severity] || '#4ade80',
                       background: (severityColor[acne_severity] || '#4ade80') + '18' }}>
              {acne_severity || 'none'}
            </span>
          </div>
          <p className="text-sm text-cream/70 font-light">
            {acne_count > 0 ? `${acne_count} spot${acne_count > 1 ? 's' : ''} detected` : 'Clear skin detected'}
          </p>
        </div>

        {/* Bars */}
        {bars.map(({ label, value, color }) => (
          <div key={label}>
            <div className="flex justify-between mb-1.5">
              <span className="text-[10px] tracking-widest uppercase text-cream/30">{label}</span>
              <span className="text-[11px] text-cream/60">{value}%</span>
            </div>
            <div className="h-1 rounded-full bg-white/5">
              <div className="h-full rounded-full transition-all duration-1000"
                style={{ width:`${value}%`, background: color }} />
            </div>
          </div>
        ))}

        {/* Recommendations */}
        {recommendations?.length > 0 && (
          <div>
            <p className="text-[10px] tracking-widest uppercase text-gold/60 mb-3">Recommendations</p>
            <div className="space-y-2">
              {recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-rose mt-0.5 text-xs">✦</span>
                  <p className="text-xs text-cream/60 font-light leading-relaxed">{r}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}