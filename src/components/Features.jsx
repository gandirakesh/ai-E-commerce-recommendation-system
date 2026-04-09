const FEATURES = [
  { icon:'💄', num:'01', title:'Virtual Makeup',       desc:'Apply lipstick, foundation & blush live on your face using 468-point AI landmark detection.' },
  { icon:'🔬', num:'02', title:'Skin Intelligence',    desc:'Detect skin tone, texture, acne zones, and hydration levels in real-time.' },
  { icon:'✦',  num:'03', title:'Smart Recommendations',desc:'AI-curated product suggestions matched to your exact skin profile and undertone.' },
  { icon:'📊', num:'04', title:'Progress Tracking',    desc:'Save analyses, compare results over time, and watch your skin health improve.' },
];

export default function Features() {
  return (
    <section className="relative py-28 px-8 overflow-hidden">
      <div className="absolute inset-0"
        style={{ background:'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(201,169,110,0.04) 0%, transparent 70%)' }} />
      <div className="max-w-6xl mx-auto relative">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-gold mb-4">— The Experience</p>
            <h2 className="font-serif text-4xl md:text-5xl font-normal leading-tight">
              Beauty meets<br />
              <em className="text-rose italic">Artificial Intelligence.</em>
            </h2>
          </div>
          <p className="text-cream/35 text-sm leading-relaxed max-w-xs font-light">
            Four powerful modules working together to give you the most advanced beauty experience available.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon, num, title, desc }) => (
            <div key={title}
              className="group hover-glow glass rounded-2xl p-6 cursor-none
                         transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px
                              bg-gradient-to-r from-transparent via-gold to-transparent
                              opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="font-serif text-5xl font-normal text-cream/5
                              group-hover:text-cream/10 transition-all duration-500 mb-4 leading-none">{num}</div>
              <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-lg mb-5
                              group-hover:scale-110 transition-transform duration-300
                              border border-rose/20 group-hover:border-rose/50">{icon}</div>
              <h3 className="font-serif text-lg font-normal mb-2
                             text-cream group-hover:text-gold transition-colors duration-300">{title}</h3>
              <p className="text-cream/40 text-sm leading-relaxed font-light
                            group-hover:text-cream/60 transition-colors duration-300">{desc}</p>
              <div className="mt-4 flex items-center gap-2 text-gold/0 group-hover:text-gold/70
                              transition-all duration-300 text-xs tracking-widest uppercase">
                <span>Learn more</span>
                <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}