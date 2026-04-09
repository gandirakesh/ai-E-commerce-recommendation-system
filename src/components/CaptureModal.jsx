// src/components/CaptureModal.jsx
import React, { useEffect, useState } from 'react';

export default function CaptureModal({ imageDataUrl, onClose, onAnalyze }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 30);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 500);
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = imageDataUrl;
    a.download = `glamai-${Date.now()}.png`;
    a.click();
  };

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 5000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `rgba(10,7,6,${visible ? '0.92' : '0'})`,
        backdropFilter: `blur(${visible ? '14px' : '0px'})`,
        transition: 'all 0.5s cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      <div style={{
        width: '520px', maxWidth: '92vw',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: '0 60px 120px rgba(0,0,0,0.7)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.97)',
        transition: 'all 0.6s cubic-bezier(0.16,1,0.3,1)',
      }}>

        {/* Header */}
        <div style={{
          padding: '24px 28px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-ui)', fontSize: '9px', letterSpacing: '0.22em',
              textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '4px',
            }}>Captured</div>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 300,
              color: 'var(--text-primary)',
            }}>Your Look</h3>
          </div>
          <ModalIconButton onClick={handleClose} label="✕" />
        </div>

        {/* Image Preview */}
        <div style={{ position: 'relative', background: 'var(--deep)', overflow: 'hidden' }}>
          <img
            src={imageDataUrl} alt="Captured look"
            style={{
              width: '100%', display: 'block',
              opacity: visible ? 1 : 0,
              transition: 'opacity 0.8s cubic-bezier(0.16,1,0.3,1) 0.2s',
            }}
          />

          {/* Corner accents on image */}
          {['tl','tr','bl','br'].map(pos => (
            <div key={pos} style={{
              position: 'absolute', pointerEvents: 'none',
              top:    pos.startsWith('t') ? '12px' : 'auto',
              bottom: pos.startsWith('b') ? '12px' : 'auto',
              left:   pos.endsWith('l')   ? '12px' : 'auto',
              right:  pos.endsWith('r')   ? '12px' : 'auto',
              width: '18px', height: '18px',
              borderTop:    pos.startsWith('t') ? '1px solid rgba(201,169,110,0.55)' : 'none',
              borderBottom: pos.startsWith('b') ? '1px solid rgba(201,169,110,0.55)' : 'none',
              borderLeft:   pos.endsWith('l')   ? '1px solid rgba(201,169,110,0.55)' : 'none',
              borderRight:  pos.endsWith('r')   ? '1px solid rgba(201,169,110,0.55)' : 'none',
            }} />
          ))}

          {/* Timestamp */}
          <div style={{
            position: 'absolute', bottom: '14px', left: '14px',
            padding: '5px 10px',
            background: 'rgba(10,7,6,0.78)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(201,169,110,0.15)',
          }}>
            <span style={{
              fontFamily: 'var(--font-ui)', fontSize: '8px', letterSpacing: '0.16em',
              textTransform: 'uppercase', color: 'var(--text-muted)',
            }}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{
          padding: '20px 28px', display: 'flex', gap: '10px',
          borderTop: '1px solid var(--border)',
        }}>
          <ModalButton primary onClick={onAnalyze}>Analyse Skin</ModalButton>
          <ModalButton onClick={handleDownload}>Download</ModalButton>
          <ModalButton danger onClick={handleClose}>Discard</ModalButton>
        </div>
      </div>
    </div>
  );
}

function ModalIconButton({ onClick, label }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'none', cursor: 'none', borderRadius: '2px',
        border: `1px solid ${hovered ? 'rgba(201,169,110,0.3)' : 'var(--border)'}`,
        width: '36px', height: '36px',
        color: hovered ? 'var(--gold)' : 'var(--text-muted)',
        fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.3s',
      }}
    >{label}</button>
  );
}

function ModalButton({ children, onClick, primary, danger }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: primary ? 1 : 'none',
        padding: '13px 20px', cursor: 'none',
        fontFamily: 'var(--font-ui)', fontSize: '9px', textTransform: 'uppercase',
        letterSpacing: primary && hovered ? '0.24em' : '0.18em',
        transition: 'all 0.35s cubic-bezier(0.16,1,0.3,1)',
        background: primary ? (hovered ? 'var(--gold-light)' : 'var(--gold)') : 'none',
        color: primary
          ? 'var(--black)'
          : danger
          ? (hovered ? 'var(--rose-light)' : 'var(--text-muted)')
          : (hovered ? 'var(--gold)' : 'var(--text-secondary)'),
        border: primary
          ? 'none'
          : `1px solid ${!danger && hovered ? 'rgba(201,169,110,0.25)' : 'var(--border)'}`,
      }}
    >{children}</button>
  );
}
