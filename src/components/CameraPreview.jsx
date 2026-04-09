import { useEffect, useRef, useState } from 'react';

// ── Landmark indices ──────────────────────────────────────────
export const LANDMARK_GROUPS = {
  lipsOuter: [61,146,91,181,84,17,314,405,321,375,291,308,324,318,402,317,14,87,178,88,95,185,40,39,37,0,267,269,270,409,415,310,311,312,13,82,81,42,183,78],
  lipsInner: [78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95],
  leftEye:   [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],
  rightEye:  [362,382,381,380,374,373,372,371,370,369,368,264,293,296,334,296],
  leftBrow:  [276,283,282,295,285,300,293,334,296,336],
  rightBrow: [46,53,52,65,55,70,63,105,66,107],
  faceOval:  [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],
};

function hexToRgb(hex) {
  return {
    r: parseInt(hex.slice(1,3),16),
    g: parseInt(hex.slice(3,5),16),
    b: parseInt(hex.slice(5,7),16),
  };
}

function drawAll(ctx, landmarks, W, H, mirrored, makeup) {
  if (!landmarks?.length || !ctx) return;

  const px = (i) => ({
    x: mirrored ? W - landmarks[i].x * W : landmarks[i].x * W,
    y: landmarks[i].y * H,
  });

  const poly = (indices, stroke, lw, fill) => {
    if (!indices?.length) return;
    const pts = indices.map(i => px(i));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = stroke;
    ctx.lineWidth   = lw;
    ctx.stroke();
  };

  // Mesh guide
  poly(LANDMARK_GROUPS.faceOval,  'rgba(255,255,255,0.10)', 0.6);
  poly(LANDMARK_GROUPS.leftEye,   'rgba(150,210,255,0.6)',  1.0);
  poly(LANDMARK_GROUPS.rightEye,  'rgba(150,210,255,0.6)',  1.0);
  poly(LANDMARK_GROUPS.leftBrow,  'rgba(201,169,110,0.6)',  1.0);
  poly(LANDMARK_GROUPS.rightBrow, 'rgba(201,169,110,0.6)',  1.0);

  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  landmarks.forEach((lm, i) => {
    if (i % 5 !== 0) return;
    ctx.beginPath();
    ctx.arc(mirrored ? W - lm.x*W : lm.x*W, lm.y*H, 0.8, 0, Math.PI*2);
    ctx.fill();
  });

  // Lipstick overlay
  if (makeup?.enabled && makeup?.lip) {
    const { r, g, b } = hexToRgb(makeup.lip);
    const alpha = (makeup.opacity || 70) / 100;

    ctx.save();

    const outerPts = LANDMARK_GROUPS.lipsOuter.map(i => px(i));
    ctx.beginPath();
    ctx.moveTo(outerPts[0].x, outerPts[0].y);
    outerPts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();

    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.85})`;
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.4})`;
    ctx.fill();

    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.9})`;
    ctx.lineWidth   = 1.2;
    ctx.stroke();

    const topLip = px(13);
    const glossGrad = ctx.createRadialGradient(topLip.x, topLip.y - 4, 0, topLip.x, topLip.y - 4, 20);
    glossGrad.addColorStop(0, `rgba(255,255,255,${alpha * 0.35})`);
    glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glossGrad;
    ctx.fill();

    ctx.restore();
  }
}

// ── Stable MediaPipe singleton ────────────────────────────────
let _fm = null;

function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

async function initFaceMesh(onResults) {
  if (_fm) { try { await _fm.close(); } catch(_) {} _fm = null; }

  // Use unpkg mirror — more reliable than jsdelivr for mediapipe WASM
  const BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619';
  await loadScript(`${BASE}/face_mesh.js`);

  const fm = new window.FaceMesh({
    locateFile: f => `${BASE}/${f}`,
  });
  fm.setOptions({
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  fm.onResults(onResults);
  await fm.initialize();
  _fm = fm;
  return fm;
}

// ── Component ─────────────────────────────────────────────────
export default function CameraPreview({ videoRef, canvasRef, onLandmarks, makeup }) {
  const [active,    setActive]    = useState(false);
  const [facing,    setFacing]    = useState('user');
  const [error,     setError]     = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [loadMsg,   setLoadMsg]   = useState('');
  const [detecting, setDetecting] = useState(false);

  const streamRef     = useRef(null);
  const rafRef        = useRef(null);
  const mountedRef    = useRef(true);
  const processingRef = useRef(false);
  const makeupRef     = useRef(makeup);

  // Keep makeupRef always current — no loop restart needed
  useEffect(() => { makeupRef.current = makeup; }, [makeup]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; cleanup(); };
  }, []); // eslint-disable-line

  const cleanup = () => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    processingRef.current = false;
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef?.current) { videoRef.current.pause(); videoRef.current.srcObject = null; }
    const c = canvasRef?.current;
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
  };

  const startLoop = (fm, mirrored) => {
    const tick = async () => {
      if (!mountedRef.current) return;
      const v = videoRef?.current;
      if (v && v.readyState >= 2 && !v.paused && !processingRef.current) {
        processingRef.current = true;
        try { await fm.send({ image: v }); }
        catch (_) { /* swallow */ }
        finally { processingRef.current = false; } // ← always release lock
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const startCamera = async (facingMode = facing) => {
    if (loading) return;
    setLoading(true); setError(null); setDetecting(false);

    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    processingRef.current = false;
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;

    try {
      setLoadMsg('Starting camera…');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false,
      });
      if (!mountedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;

      const video = videoRef?.current;
      if (!video) throw new Error('Video element not ready');
      video.pause(); video.srcObject = null;
      await new Promise(r => setTimeout(r, 80));
      video.srcObject = stream;

      await new Promise((res, rej) => {
        const t = setTimeout(() => rej(new Error('Camera timeout')), 12000);
        video.onloadedmetadata = async () => {
          clearTimeout(t);
          try { await video.play(); res(); } catch(e) { rej(e); }
        };
      });

      if (!mountedRef.current) return;
      setActive(true);
      setLoadMsg('Loading AI model…');
      const mirrored = facingMode === 'user';

      const fm = await initFaceMesh((results) => {
        if (!mountedRef.current) return;
        const canvas = canvasRef?.current;
        const v2 = videoRef?.current;
        if (!canvas || !v2) return;

        if (canvas.width !== v2.videoWidth || canvas.height !== v2.videoHeight) {
          canvas.width  = v2.videoWidth  || 640;
          canvas.height = v2.videoHeight || 480;
        }

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.multiFaceLandmarks?.length > 0) {
          const lms = results.multiFaceLandmarks[0];
          drawAll(ctx, lms, canvas.width, canvas.height, mirrored, makeupRef.current);
          onLandmarks?.(lms);
          if (mountedRef.current) setDetecting(true);
        } else {
          onLandmarks?.(null);
          if (mountedRef.current) setDetecting(false);
        }
      });

      if (!mountedRef.current) return;
      startLoop(fm, mirrored);

    } catch (err) {
      if (!mountedRef.current) return;
      const msg = {
        NotAllowedError:  'Camera permission denied. Please allow access in browser settings.',
        NotFoundError:    'No camera found on this device.',
        NotReadableError: 'Camera is in use by another app.',
      };
      setError(msg[err.name] || `Error: ${err.message}`);
      setActive(false);
    } finally {
      if (mountedRef.current) { setLoading(false); setLoadMsg(''); }
    }
  };

  const stopCamera = () => {
    cleanup(); setActive(false); setDetecting(false); onLandmarks?.(null);
  };

  const toggleFacing = () => {
    const next = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    if (active) startCamera(next);
  };

  const isMirrored = facing === 'user';
  const badgeStyle = detecting
    ? { color:'#4ade80', border:'1px solid rgba(74,222,128,0.3)', background:'rgba(74,222,128,0.08)' }
    : active
    ? { color:'#C8748A', border:'1px solid rgba(200,116,138,0.3)', background:'rgba(200,116,138,0.08)' }
    : { color:'rgba(245,239,232,0.3)', border:'1px solid rgba(245,239,232,0.1)', background:'rgba(0,0,0,0.3)' };

  return (
    <div className="glass-strong rounded-2xl relative overflow-hidden" style={{ aspectRatio:'4/3' }}>

      <video ref={videoRef} autoPlay muted playsInline
        className={`w-full h-full object-cover transition-opacity duration-700 ${active?'opacity-100':'opacity-0'}`}
        style={{ transform: isMirrored ? 'scaleX(-1)' : 'none' }} />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {!active && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
          {loading ? (
            <>
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border border-rose/20" />
                <div className="absolute inset-0 rounded-full border-t border-rose animate-spin" />
                <div className="absolute inset-2 rounded-full border border-gold/10" />
              </div>
              <div className="text-center">
                <p className="text-[11px] tracking-[0.25em] uppercase text-cream/40">{loadMsg}</p>
                <p className="text-[9px] tracking-widest uppercase text-cream/20 mt-1">First load may take a moment</p>
              </div>
            </>
          ) : error ? (
            <div className="text-center px-10 max-w-sm">
              <div className="text-4xl mb-4">⚠️</div>
              <p className="text-sm text-rose/80 leading-relaxed mb-4 font-light">{error}</p>
              <button onClick={() => startCamera()}
                className="btn-luxury text-[11px] tracking-widest uppercase border border-rose/40
                           text-rose px-6 py-2.5 rounded-full hover:bg-rose/10 cursor-none">
                Try Again
              </button>
            </div>
          ) : (
            <div className="text-center flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full glass flex items-center justify-center text-3xl">📹</div>
                <div className="absolute -inset-2 rounded-full border border-dashed border-rose/15 spin-slow" />
                <div className="absolute -inset-5 rounded-full border border-dashed border-gold/8 spin-slow"
                  style={{ animationDirection:'reverse', animationDuration:'12s' }} />
              </div>
              <div>
                <p className="text-[11px] tracking-[0.25em] uppercase text-cream/30 mb-1">Camera Studio</p>
                <p className="text-xs text-cream/20 font-light">Press start to activate AI makeup</p>
              </div>
              <button onClick={() => startCamera()}
                className="btn-luxury flex items-center gap-3 bg-rose text-white text-[11px]
                           tracking-[0.2em] uppercase px-8 py-3.5 rounded-full border border-rose/30 cursor-none">
                <span className="w-2 h-2 rounded-full bg-white blink" />
                Start Camera
              </button>
            </div>
          )}
        </div>
      )}

      {['top-3 left-3 border-t border-l','top-3 right-3 border-t border-r',
        'bottom-3 left-3 border-b border-l','bottom-3 right-3 border-b border-r',
      ].map((cls, i) => (
        <span key={i} className={`absolute w-6 h-6 border-rose/40 ${cls}`} />
      ))}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2
                      text-[10px] tracking-[0.2em] uppercase px-4 py-1.5 rounded-full
                      backdrop-blur-sm transition-all duration-500" style={badgeStyle}>
        <span className={`w-1.5 h-1.5 rounded-full ${detecting?'bg-green-400 blink':active?'bg-rose blink':'bg-cream/30'}`} />
        {detecting ? 'Face Detected ✦' : active ? 'Live Feed' : 'Camera Off'}
      </div>

      {active && (
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={toggleFacing}
            className="w-9 h-9 glass-strong rounded-full flex items-center justify-center
                       text-cream/60 hover:text-gold transition-all cursor-none text-sm">🔄</button>
          <button onClick={stopCamera}
            className="w-9 h-9 glass-strong rounded-full flex items-center justify-center
                       text-cream/60 hover:text-rose transition-all cursor-none text-sm">⏹</button>
        </div>
      )}

      {active && <div className="scan-line" />}
    </div>
  );
}