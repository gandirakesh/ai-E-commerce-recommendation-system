import { useRef, useState, useEffect, useCallback } from 'react';
import CameraPreview from '../components/CameraPreview';
import ProductPanel  from '../components/ProductPanel';
import ResultsPanel  from '../components/ResultsPanel';

const API = 'http://127.0.0.1:5001';

export default function CameraPage() {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const dotRef    = useRef(null);
  const ringRef   = useRef(null);

  const [landmarks,    setLandmarks]    = useState(null);
  const [makeup,       setMakeup]       = useState({ lip:'#C8435A', opacity:70, enabled:true });
  const [results,      setResults]      = useState(null);
  const [analyzing,    setAnalyzing]    = useState(false);
  const [capturedImg,  setCapturedImg]  = useState(null);
  const [showResults,  setShowResults]  = useState(false);

  // ── Custom cursor ─────────────────────────────────────────
  useEffect(() => {
    const move = (e) => {
      if (dotRef.current)  { dotRef.current.style.left  = e.clientX+'px'; dotRef.current.style.top  = e.clientY+'px'; }
      if (ringRef.current) { ringRef.current.style.left = e.clientX+'px'; ringRef.current.style.top = e.clientY+'px'; }
    };
    const over = (e) => {
      const el = e.target.closest('button,a,input,[role="button"]');
      ringRef.current?.classList.toggle('hovering', !!el);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); };
  }, []);

  // ── Step 5: Capture frame ─────────────────────────────────
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const out  = document.createElement('canvas');
    out.width  = video.videoWidth;
    out.height = video.videoHeight;
    const ctx  = out.getContext('2d');
    // Mirror the captured image naturally
    ctx.translate(out.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Draw makeup canvas overlay
    if (canvasRef.current) ctx.drawImage(canvasRef.current, 0, 0);
    return out.toDataURL('image/jpeg', 0.9);
  }, []);

  // ── Step 6+7: Send to Flask for skin analysis ─────────────
  const analyzeImage = useCallback(async (imageData) => {
    setAnalyzing(true);
    setShowResults(true);
    setResults(null);
    try {
      // Convert base64 to blob
      const res  = await fetch(imageData);
      const blob = await res.blob();
      const form = new FormData();
      form.append('image', blob, 'capture.jpg');

      const response = await fetch(`${API}/analyze`, {
        method: 'POST',
        body:   form,
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setResults(data);
    } catch (err) {
      setResults({ error: `Analysis failed: ${err.message}. Make sure Flask backend is running on port 5001.` });
    } finally {
      setAnalyzing(false);
    }
  }, []);

  // ── Capture + analyze ─────────────────────────────────────
  const handleCapture = useCallback(() => {
    const img = captureFrame();
    if (!img) return;
    setCapturedImg(img);
    // Auto-download
    const link    = document.createElement('a');
    link.download = `glamai-${Date.now()}.jpg`;
    link.href     = img;
    link.click();
    // Send to backend
    analyzeImage(img);
  }, [captureFrame, analyzeImage]);

  const handleAnalyze = useCallback(() => {
    const img = captureFrame();
    if (!img) { alert('Please start the camera first!'); return; }
    setCapturedImg(img);
    analyzeImage(img);
  }, [captureFrame, analyzeImage]);

  return (
    <>
      <div ref={dotRef}  className="cursor-dot"  />
      <div ref={ringRef} className="cursor-ring" />

      <main className="pt-24 pb-28 px-6 min-h-screen relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background:'radial-gradient(ellipse 70% 50% at 30% 40%, rgba(200,116,138,0.06) 0%, transparent 65%)' }} />

        <div className="max-w-6xl mx-auto relative">

          {/* Header */}
          <div className="mb-8 fade-up">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-px h-6 bg-gold/40" />
              <p className="text-[10px] tracking-[0.3em] uppercase text-gold/60">Camera Studio</p>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-normal">
              Try It On, <em className="text-rose italic">Live.</em>
            </h1>
          </div>

          {/* Landmark status */}
          <div className="flex items-center gap-3 mb-6 fade-up delay-1">
            <div className="flex items-center gap-2 glass px-4 py-2 rounded-full">
              <span className={`w-1.5 h-1.5 rounded-full transition-colors duration-300
                               ${landmarks ? 'bg-green-400 blink' : 'bg-cream/20'}`} />
              <span className="text-[10px] tracking-widest uppercase text-cream/40">
                {landmarks ? `${landmarks.length} landmarks tracked` : 'Waiting for face…'}
              </span>
            </div>
            {showResults && (
              <button onClick={() => setShowResults(false)}
                className="text-[10px] tracking-widest uppercase text-cream/30
                           hover:text-cream/60 transition-colors cursor-none">
                Hide Results ×
              </button>
            )}
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 fade-up delay-2">
            <div className="flex flex-col gap-5">
              <CameraPreview
                videoRef={videoRef}
                canvasRef={canvasRef}
                onLandmarks={setLandmarks}
                makeup={makeup}
              />

              {/* Step 8: Results panel */}
              {showResults && (
                <ResultsPanel results={results} loading={analyzing} />
              )}

              {/* Captured preview */}
              {capturedImg && showResults && (
                <div className="glass-strong rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-gold/10">
                    <p className="text-[10px] tracking-widest uppercase text-cream/40">Captured Frame</p>
                  </div>
                  <img src={capturedImg} alt="Captured" className="w-full object-cover max-h-48" />
                </div>
              )}
            </div>

            <ProductPanel
              onCapture={handleCapture}
              onAnalyze={handleAnalyze}
              onMakeupChange={setMakeup}
            />
          </div>

          {/* Tips */}
          <div className="mt-6 flex items-center gap-6 flex-wrap fade-up delay-3">
            {['💡 Good front lighting','📐 Face camera straight-on','📏 Stay 40–60cm away'].map(tip => (
              <span key={tip} className="text-[10px] tracking-wide text-cream/25 font-light">{tip}</span>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}