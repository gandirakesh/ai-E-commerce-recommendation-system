import { useNavigate, useLocation } from 'react-router-dom';

const TABS = [
  { icon:'⌂', label:'Home',      path:'/'       },
  { icon:'◉', label:'Camera',    path:'/camera' },
  { icon:'◈', label:'Analyze',   path:'/camera' },
  { icon:'▤', label:'Dashboard', path:'/'       },
  { icon:'◎', label:'Profile',   path:'/'       },
];

export default function BottomNav() {
  const navigate     = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="glass-strong mx-4 mb-4 rounded-2xl flex items-center justify-around px-2 py-3">
        {TABS.map(({ icon, label, path }) => {
          const active = pathname === path;
          return (
            <button key={label} onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl
                          cursor-none transition-all duration-300
                          ${active ? 'bg-rose/15' : 'hover:bg-cream/5'}`}>
              <span className={`text-base ${active?'text-rose':'text-cream/30'}`}>{icon}</span>
              <span className={`text-[9px] tracking-widest uppercase ${active?'text-rose':'text-cream/25'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}