import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Scan, X, ScanFace } from 'lucide-react';
import FaceEnrollment from '../pages/admin/FaceEnrollment';
import FaceRecognition from '../pages/admin/FaceRecognition';

const c = {
  txt:  '#0B3D2E',
  sub:  '#0B3D2E',
  soft: '#F9F6EE',
  mid:  '#0B3D2E',
  bg:   '#F9F6EE',
  deep: '#0B3D2E',
};

const TABS = [
  { id: 'recognition', label: 'Face Check-in',  icon: Camera },
  { id: 'enrollment',  label: 'Face Enrollment', icon: Scan   },
];

const SIZE = 56; // bubble diameter in px

const STYLES = `
  @keyframes fb-pop {
    0%   { transform: scale(0);    opacity: 0; }
    65%  { transform: scale(1.18); opacity: 1; }
    100% { transform: scale(1); }
  }
  @keyframes fb-ring {
    0%   { transform: scale(1); opacity: 0.5; }
    100% { transform: scale(2.2); opacity: 0; }
  }
  @keyframes fb-overlay-in  { from { opacity: 0; } to { opacity: 1; } }
  @keyframes fb-overlay-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes fb-panel-in  { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes fb-panel-out { from { transform: translateX(0); }   to { transform: translateX(100%); } }

  .fb-btn {
    animation: fb-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .fb-btn:hover  { transform: scale(1.12); }
  .fb-btn:active { transform: scale(0.92); }
  .fb-btn { transition: transform 0.15s ease, box-shadow 0.15s ease; }

  .fb-ring {
    animation: fb-ring 1.6s ease-out infinite;
  }
  .fb-overlay-in  { animation: fb-overlay-in  0.22s ease both; }
  .fb-overlay-out { animation: fb-overlay-out 0.22s ease both; }
  .fb-panel-in  { animation: fb-panel-in  0.35s cubic-bezier(0.34, 1.15, 0.64, 1) both; }
  .fb-panel-out { animation: fb-panel-out 0.28s cubic-bezier(0.36, 0, 0.66, 0) both; }
`;

/**
 * FaceBubble – draggable floating action button that opens Face Recognition /
 * Enrollment in an animated right-side panel. Works on any dashboard.
 *
 * Props:
 *   token       – Sanctum bearer token
 *   showEnroll  – show the Enrollment tab (default: true)
 */
export default function FaceBubble({ token, showEnroll = true }) {
  // ── Modal state with close-animation support ──
  const [mounted,  setMounted]  = useState(false); // panel in DOM
  const [closing,  setClosing]  = useState(false); // playing exit anim
  const [tab,      setTab]      = useState('recognition');

  // ── Drag state ──
  // Initial position: bottom-right corner
  const [pos, setPos] = useState({ x: window.innerWidth - SIZE - 24, y: window.innerHeight - SIZE - 24 });
  const drag    = useRef({ active: false, ox: 0, oy: 0, moved: false });
  const wrapRef = useRef(null);

  // Clamp bubble inside viewport on window resize
  useEffect(() => {
    const onResize = () =>
      setPos(p => ({
        x: Math.min(p.x, window.innerWidth  - SIZE),
        y: Math.min(p.y, window.innerHeight - SIZE),
      }));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const tabs = showEnroll ? TABS : TABS.filter(t => t.id === 'recognition');

  // ── Open / close helpers ──
  const openPanel = () => { setMounted(true); setClosing(false); };
  const closePanel = () => {
    setClosing(true);
    setTimeout(() => { setMounted(false); setClosing(false); }, 300);
  };

  // ── Drag handlers (pointer events for touch + mouse) ──
  const onPointerDown = useCallback((e) => {
    drag.current = { active: true, ox: e.clientX - pos.x, oy: e.clientY - pos.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  }, [pos]);

  const onPointerMove = useCallback((e) => {
    if (!drag.current.active) return;
    const nx = Math.max(0, Math.min(window.innerWidth  - SIZE, e.clientX - drag.current.ox));
    const ny = Math.max(0, Math.min(window.innerHeight - SIZE, e.clientY - drag.current.oy));
    // Mark as moved only after a few pixels to distinguish click from drag
    if (Math.abs(e.clientX - (drag.current.ox + pos.x)) > 4 ||
        Math.abs(e.clientY - (drag.current.oy + pos.y)) > 4) {
      drag.current.moved = true;
    }
    setPos({ x: nx, y: ny });
  }, [pos]);

  const onPointerUp = useCallback(() => {
    const wasDrag = drag.current.moved;
    drag.current.active = false;
    drag.current.moved  = false;
    if (!wasDrag) {
      // It was a clean click — toggle the panel
      mounted && !closing ? closePanel() : openPanel();
    }
  }, [mounted, closing]);

  return (
    <>
      <style>{STYLES}</style>

      {/* ── Draggable Floating Button ── */}
      <div
        ref={wrapRef}
        style={{
          position: 'fixed',
          left: pos.x,
          top:  pos.y,
          zIndex: 40,
          width:  SIZE,
          height: SIZE,
          cursor: drag.current.active ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {/* Animated pulse ring */}
        <span
          className="fb-ring"
          style={{
            position: 'absolute', inset: 0,
            borderRadius: '50%',
            backgroundColor: c.sub,
            opacity: 0.35,
            pointerEvents: 'none',
          }}
        />
        {/* The button itself */}
        <button
          title="Face Tools (drag to move)"
          className="fb-btn"
          style={{
            width: SIZE, height: SIZE,
            borderRadius: '50%',
            backgroundColor: c.sub,
            color: '#fff',
            border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(11,61,46,0.45)',
            position: 'relative',
            pointerEvents: 'none', // let the wrapper handle pointer events
          }}
        >
          <ScanFace size={24} />
        </button>
      </div>

      {/* ── Slide-in Panel ── */}
      {mounted && (
        <div
          className={closing ? 'fb-overlay-out' : 'fb-overlay-in'}
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end',
            backgroundColor: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={e => e.target === e.currentTarget && closePanel()}
        >
          <div
            className={closing ? 'fb-panel-out' : 'fb-panel-in'}
            style={{
              position: 'relative',
              width: '100%', maxWidth: '42rem',
              display: 'flex', flexDirection: 'column',
              backgroundColor: '#fff',
              boxShadow: '-8px 0 40px rgba(0,0,0,0.18)',
              borderLeft: `1px solid ${c.soft}`,
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '1rem 1.5rem',
                borderBottom: `1px solid ${c.soft}`,
                backgroundColor: c.bg,
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ScanFace size={20} style={{ color: c.sub }} />
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: c.txt }}>Face Tools</span>
              </div>

              {/* Tab switcher */}
              <div style={{
                display: 'flex', gap: 4,
                backgroundColor: '#fff', borderRadius: 12,
                padding: 4, border: `1px solid ${c.soft}`,
              }}>
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 8,
                      fontSize: '0.75rem', fontWeight: 600,
                      border: 'none', cursor: 'pointer',
                      transition: 'background 0.2s, color 0.2s',
                      backgroundColor: tab === id ? c.sub : 'transparent',
                      color: tab === id ? '#fff' : c.deep,
                    }}
                  >
                    <Icon size={13} />
                    {label}
                  </button>
                ))}
              </div>

              <button
                onClick={closePanel}
                style={{
                  padding: 8, borderRadius: 8, border: 'none',
                  background: 'transparent', cursor: 'pointer', color: c.deep,
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>
              {tab === 'recognition' && <FaceRecognition token={token} />}
              {tab === 'enrollment'  && <FaceEnrollment  token={token} />}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
