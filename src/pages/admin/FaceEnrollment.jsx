import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import {
  Camera, CheckCircle2, XCircle, User, RefreshCw, Scan,
  AlertTriangle, Loader2, Trash2, ChevronRight, Search,
  Maximize2, Minimize2,
} from 'lucide-react';

import { API_BASE as API, FACE_MODEL_URL as MODEL_URL } from '../../config';

const c = {
  txt:   '#0B3D2E',
  sub:   '#0B3D2E',
  body:  '#2B2B2B',
  deep:  '#0B3D2E',
  mid:   '#0B3D2E',
  soft:  '#F9F6EE',
  light: '#F9F6EE',
  bg:    '#F9F6EE',
};

async function loadModels() {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
}

function apiFetch(path, token, opts = {}) {
  return fetch(`${API}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(opts.headers || {}),
    },
  }).then(async (r) => {
    const ct = r.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await r.json() : await r.text();
    if (!r.ok) throw new Error(data?.message || 'Request failed');
    return data;
  });
}

// ── Enrollment Steps ───────────────────────────────────────────────────────────
const ENROLL_STEPS = [
  { id: 'left',   label: 'Turn Left',     sub: 'Slowly turn your head to the left',   arrow: '←' },
  { id: 'center', label: 'Look Straight', sub: 'Now look directly at the camera',     arrow: '◎' },
  { id: 'right',  label: 'Turn Right',    sub: 'Slowly turn your head to the right',  arrow: '→' },
];
const HOLD_MS = 800; // ms to hold correct pose before auto-capture
// Throttle: run inference at most every N ms so we don't hammer slower GPUs
const DETECT_THROTTLE_MS = 120;

/** Estimate horizontal head turn using 68-point landmarks.
 *  Coordinates are in the raw (unmirrored) camera frame:
 *    low ratio  → nose left in image  → "Turn Left"  step (user turns their own right)
 *    high ratio → nose right in image → "Turn Right" step (user turns their own left)
 *  Thresholds are intentionally lenient so a modest turn is accepted.
 */
function getHeadYaw(landmarks) {
  const pos      = landmarks.positions;
  const leftEye  = pos[36]; // outer-left eye corner
  const rightEye = pos[45]; // outer-right eye corner
  const nose     = pos[30]; // nose tip
  const eyeW     = rightEye.x - leftEye.x;
  if (eyeW <= 0) return 'center';
  const ratio = (nose.x - leftEye.x) / eyeW;
  // Wider dead-zone (0.35–0.65) so a gentle turn is enough
  if (ratio < 0.30) return 'left';
  if (ratio > 0.70) return 'right';
  return 'center';
}

// ── Webcam Enrollment Modal ────────────────────────────────────────────────────
function EnrollModal({ student, token, onClose, onSuccess }) {
  const videoRef      = useRef(null);
  const canvasRef     = useRef(null);
  const streamRef     = useRef(null);
  const cameraRef     = useRef(null);    // fullscreen target
  const rafRef        = useRef(null);    // current requestAnimationFrame handle
  const activeRef     = useRef(false);   // set false to cleanly stop the detect loop
  const holdStartRef  = useRef(null);
  const stepIdxRef    = useRef(0);       // shadow of stepIdx for use inside detect loop
  const collectedRef  = useRef([]);      // descriptors accumulated across steps
  const lastDetectRef = useRef(0);       // timestamp of last inference — throttle guard

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      cameraRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  const [modelsReady, setModelsReady] = useState(false);
  const [camReady,    setCamReady]    = useState(false);
  const [phase,       setPhase]       = useState('loading'); // loading | guiding | saving | done | error
  const [stepIdx,     setStepIdx]     = useState(0);
  const [stepsDone,   setStepsDone]   = useState([false, false, false]);
  const [faceOk,      setFaceOk]      = useState(false);
  const [holdPct,     setHoldPct]     = useState(0);
  const [message,     setMessage]     = useState('');
  const [capturedImg, setCapturedImg] = useState(null);
  const [finalDesc,   setFinalDesc]   = useState(null); // set when all steps pass → triggers save

  // Keep ref in sync
  useEffect(() => { stepIdxRef.current = stepIdx; }, [stepIdx]);

  // ── Load face-api models ────────────────────────────────────────────────────
  useEffect(() => {
    loadModels()
      .then(() => setModelsReady(true))
      .catch(() => { setPhase('error'); setMessage('Failed to load AI models.'); });
  }, []);

  // ── Start webcam once models ready ─────────────────────────────────────────
  useEffect(() => {
    if (!modelsReady) return;
    navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360, facingMode: 'user' } })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => { setCamReady(true); setPhase('guiding'); };
        }
      })
      .catch(() => { setPhase('error'); setMessage('Camera access denied. Please allow camera permission.'); });
    return () => {
      activeRef.current = false;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, [modelsReady]);

  // ── Save when all steps complete ────────────────────────────────────────────
  useEffect(() => {
    if (!finalDesc) return;
    setPhase('saving');
    // Snapshot from video
    const video = videoRef.current;
    if (video) {
      const snap = document.createElement('canvas');
      snap.width  = video.videoWidth;
      snap.height = video.videoHeight;
      snap.getContext('2d').drawImage(video, 0, 0);
      setCapturedImg(snap.toDataURL('image/jpeg', 0.8));
    }
    // Send all 3 raw angle descriptors — FaceMatcher uses minimum-distance
    // across all of them, dramatically improving recognition at different poses.
    apiFetch(`/students/${student.id}/face`, token, {
      method: 'POST',
      body: JSON.stringify({ descriptors: collectedRef.current }),
    })
      .then(() => {
        setPhase('done');
        setMessage(`Face enrolled successfully for ${student.name}!`);
        setTimeout(() => onSuccess(), 1800);
      })
      .catch(e => { setPhase('error'); setMessage(e.message); });
  }, [finalDesc, student, token, onSuccess]);

  // ── Detection + pose-hold loop ─────────────────────────────────────────────
  // Uses activeRef as a stop flag so the loop can be safely halted at any point,
  // even mid-await. Next RAF is scheduled only AFTER detection returns, preventing
  // concurrent inference calls and keeping the loop self-throttled.
  useEffect(() => {
    if (!camReady || phase !== 'guiding') return;

    activeRef.current = true;

    const detect = async () => {
      if (!activeRef.current) return;

      // Throttle: skip frame if last inference was too recent
      const now = Date.now();
      if (now - lastDetectRef.current < DETECT_THROTTLE_MS) {
        if (activeRef.current) rafRef.current = requestAnimationFrame(detect);
        return;
      }
      lastDetectRef.current = now;

      const video = videoRef.current;
      if (video?.readyState >= 2) {
        try {
          // ── Phase 1: detect face + landmarks (fast, skips recognition net) ──
          const detection = await faceapi
            .detectSingleFace(
              video,
              new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.25 })
            )
            .withFaceLandmarks();

          if (!activeRef.current) return;

          // Draw landmarks on canvas
          if (canvasRef.current) {
            const dims = { width: video.videoWidth, height: video.videoHeight };
            faceapi.matchDimensions(canvasRef.current, dims);
            const ctx = canvasRef.current.getContext('2d');
            ctx.clearRect(0, 0, dims.width, dims.height);
            if (detection) {
              const resized = faceapi.resizeResults(detection, dims);
              faceapi.draw.drawFaceLandmarks(canvasRef.current, [resized]);
            }
          }

          const curStep   = stepIdxRef.current;
          const targetYaw = ENROLL_STEPS[curStep].id;

          if (detection) {
            const yaw     = getHeadYaw(detection.landmarks);
            const correct = yaw === targetYaw;
            setFaceOk(correct);

            if (correct) {
              if (!holdStartRef.current) holdStartRef.current = Date.now();
              const elapsed = Date.now() - holdStartRef.current;
              setHoldPct(Math.min(100, (elapsed / HOLD_MS) * 100));

              if (elapsed >= HOLD_MS) {
                holdStartRef.current = null;
                setHoldPct(0);

                // ── Phase 2: only NOW run the recognition net for the descriptor ──
                const withDesc = await faceapi
                  .detectSingleFace(
                    video,
                    new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.25 })
                  )
                  .withFaceLandmarks()
                  .withFaceDescriptor();

                if (!activeRef.current) return;

                if (withDesc) {
                  collectedRef.current.push(Array.from(withDesc.descriptor));
                }

                const nextStep = curStep + 1;
                setStepsDone(prev => { const n = [...prev]; n[curStep] = true; return n; });

                if (nextStep < ENROLL_STEPS.length) {
                  stepIdxRef.current = nextStep;
                  setStepIdx(nextStep);
                  setFaceOk(false);
                } else {
                  // All steps done — stop loop and trigger save
                  activeRef.current = false;
                  setFinalDesc(collectedRef.current);
                  return; // do NOT schedule next RAF
                }
              }
            } else {
              holdStartRef.current = null;
              setHoldPct(0);
            }
          } else {
            setFaceOk(false);
            holdStartRef.current = null;
            setHoldPct(0);
          }
        } catch (_) {
          // swallow transient detection errors (e.g. video frame not ready)
        }
      }

      // Schedule next detection only after this one completes
      if (activeRef.current) {
        rafRef.current = requestAnimationFrame(detect);
      }
    };

    rafRef.current = requestAnimationFrame(detect);
    return () => {
      activeRef.current = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [camReady, phase]);

  const curStep = ENROLL_STEPS[stepIdx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-md"
        style={{ border: `1px solid ${c.soft}` }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: c.soft }}>
          <div>
            <h3 className="font-bold" style={{ color: c.txt }}>Enroll Face</h3>
            <p className="text-xs mt-0.5" style={{ color: c.body }}>{student.name} · {student.student_number}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <XCircle size={18} style={{ color: c.body }} />
          </button>
        </div>

        {/* Camera area */}
        <div ref={cameraRef} className="relative bg-black" style={{ aspectRatio: '4/3' }}>
          {(capturedImg && phase !== 'guiding') ? (
            <img src={capturedImg} alt="Captured" className="w-full h-full object-cover" />
          ) : (
            <>
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }} />
            </>
          )}

          {/* Fullscreen toggle — always visible on camera area */}
          <button onClick={toggleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="absolute top-2 right-2 z-10 p-1.5 rounded-full transition-colors"
            style={{ backgroundColor: 'rgba(0,0,0,0.50)', color: 'white' }}>
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          {/* Corner brackets */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-48 h-48 relative">
              {['top-0 left-0 border-t-2 border-l-2', 'top-0 right-0 border-t-2 border-r-2',
                'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((cls, i) => (
                <div key={i} className={`absolute w-8 h-8 rounded-sm ${cls}`}
                  style={{ borderColor: faceOk ? '#22c55e' : c.txt }} />
              ))}
            </div>
          </div>

          {/* ── Guided instruction overlay ── */}
          {phase === 'guiding' && (
            <div className="absolute bottom-0 left-0 right-0 p-4 flex flex-col items-center"
              style={{ background: 'linear-gradient(0deg,rgba(0,0,0,0.78) 0%,transparent 100%)' }}>
              {/* Big directional arrow */}
              <div className="text-5xl font-black leading-none mb-1 transition-colors duration-300"
                style={{ color: faceOk ? '#4ade80' : 'white', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
                {curStep.arrow}
              </div>
              <p className="text-white font-bold text-base tracking-wide">{curStep.label}</p>
              <p className="text-white/70 text-xs text-center mt-0.5">{curStep.sub}</p>
              {/* Hold progress bar */}
              {holdPct > 0 && (
                <div className="w-36 h-1.5 rounded-full bg-white/25 mt-2.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-100"
                    style={{ width: `${holdPct}%`, backgroundColor: '#4ade80' }} />
                </div>
              )}
            </div>
          )}

          {/* Loading overlay */}
          {phase === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75">
              <Loader2 size={32} className="animate-spin text-white mb-2" />
              <p className="text-white/80 text-sm">Loading AI models…</p>
            </div>
          )}

          {/* Saving overlay */}
          {phase === 'saving' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55">
              <Loader2 size={36} className="animate-spin text-white mb-3" />
              <p className="text-white font-semibold">Saving face data…</p>
            </div>
          )}

          {/* Done overlay */}
          {phase === 'done' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center"
              style={{ background: 'rgba(20,83,45,0.6)' }}>
              <CheckCircle2 size={52} className="text-green-400 mb-2" />
              <p className="text-white font-bold text-lg">Enrolled!</p>
            </div>
          )}

          {/* Error overlay */}
          {phase === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65">
              <XCircle size={40} className="text-red-400 mb-2" />
              <p className="text-white/90 text-sm text-center px-4">{message}</p>
            </div>
          )}
        </div>

        {/* Step progress + status */}
        <div className="px-6 py-4 space-y-3">

          {/* Step indicator dots */}
          <div className="flex items-start justify-center gap-6">
            {ENROLL_STEPS.map((s, i) => {
              const done   = stepsDone[i];
              const active = i === stepIdx && phase === 'guiding';
              return (
                <div key={s.id} className="flex flex-col items-center gap-1.5">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300"
                    style={{
                      backgroundColor: done ? '#22c55e' : active ? c.txt : c.soft,
                      color:           done || active ? 'white' : c.body,
                      transform:       active ? 'scale(1.18)' : 'scale(1)',
                      boxShadow:       active ? `0 0 0 3px ${c.mid}` : 'none',
                    }}>
                    {done ? '✓' : s.arrow}
                  </div>
                  <span className="text-xs font-medium leading-tight text-center"
                    style={{ color: active ? c.txt : c.deep }}>{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* Status bar */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: c.bg }}>
            {(phase === 'loading' || phase === 'saving') &&
              <Loader2 size={16} className="animate-spin flex-shrink-0" style={{ color: c.deep }} />}
            {phase === 'guiding' && !faceOk &&
              <Scan size={16} className="animate-pulse flex-shrink-0" style={{ color: c.deep }} />}
            {phase === 'guiding' && faceOk  &&
              <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />}
            {phase === 'done'  && <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />}
            {phase === 'error' && <XCircle     size={16} className="text-red-500 flex-shrink-0" />}
            <p className="text-sm" style={{ color: c.txt }}>
              {phase === 'loading' && 'Loading AI models…'}
              {phase === 'guiding' && (faceOk
                ? `Hold still — ${curStep.label}…`
                : 'Position your face, then follow the instruction above')}
              {phase === 'saving' && 'Saving face data…'}
              {phase === 'done'   && message}
              {phase === 'error'  && message}
            </p>
          </div>

          <button onClick={onClose}
            className="w-full py-2.5 rounded-xl text-sm font-medium border transition-colors hover:bg-gray-50"
            style={{ borderColor: c.txt, color: c.body }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Student Row ────────────────────────────────────────────────────────────────
function StudentRow({ student, token, onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const removeEnrollment = async () => {
    if (!confirm(`Remove face enrollment for ${student.name}?`)) return;
    setLoading(true);
    try {
      await apiFetch(`/students/${student.id}/face`, token, { method: 'DELETE' });
      onRefresh();
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white transition-colors"
        style={{ border: `1px solid ${c.soft}`, backgroundColor: '#ffffff' }}>
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
          style={{ backgroundColor: c.sub }}>{student.name[0]?.toUpperCase()}</div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate" style={{ color: c.txt }}>{student.name}</p>
          <p className="text-xs truncate" style={{ color: c.body }}>{student.student_number} · {student.email}</p>
        </div>

        {/* Enrollment status */}
        {student.face_enrolled ? (
          <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
            <CheckCircle2 size={12} /> Enrolled
          </span>
        ) : (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={{ backgroundColor: '#f1f5f9', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
            Not enrolled
          </span>
        )}

        {/* Actions */}
        <div className="flex gap-1.5 flex-shrink-0">
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
            style={{ backgroundColor: c.txt }}>
            <Camera size={13} />
            {student.face_enrolled ? 'Re-enroll' : 'Enroll'}
          </button>
          {student.face_enrolled && (
            <button onClick={removeEnrollment} disabled={loading}
              className="p-1.5 rounded-lg transition-colors"
              style={{ backgroundColor: '#fef2f280', color: '#dc2626' }}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          )}
        </div>
      </div>

      {showModal && (
        <EnrollModal
          student={student}
          token={token}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); onRefresh(); }}
        />
      )}
    </>
  );
}

// ── Main Enrollment Page ───────────────────────────────────────────────────────
export default function FaceEnrollment({ token }) {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('all'); // all | enrolled | not_enrolled

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/students', token)
      .then(d => { setStudents(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.student_number?.toLowerCase().includes(search.toLowerCase());
    if (filter === 'enrolled')     return matchSearch && s.face_enrolled;
    if (filter === 'not_enrolled') return matchSearch && !s.face_enrolled;
    return matchSearch;
  });

  const enrolledCount = students.filter(s => s.face_enrolled).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Scan size={20} style={{ color: c.deep }} />
          <h2 className="text-lg font-bold" style={{ color: c.txt }}>Face Enrollment</h2>
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{ backgroundColor: c.light, color: c.sub }}>
            {enrolledCount} / {students.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: c.deep }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students…"
              className="pl-8 pr-3 py-2 rounded-lg text-sm outline-none w-44"
              style={{ border: `1.5px solid ${c.txt}`, color: c.txt }} />
          </div>
          <button onClick={load} className="p-2 rounded-lg hover:bg-gray-100" style={{ color: c.deep }}>
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ backgroundColor: c.light }}>
        {[['all', 'All'], ['enrolled', 'Enrolled'], ['not_enrolled', 'Not Enrolled']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              backgroundColor: filter === val ? 'white' : 'transparent',
              color: filter === val ? c.txt : c.body,
              boxShadow: filter === val ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}>{label}</button>
        ))}
      </div>

      {/* Progress bar */}
      <div className="rounded-2xl bg-white p-4 shadow-sm" style={{ border: `1px solid ${c.soft}` }}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold" style={{ color: c.txt }}>Enrollment Progress</p>
          <p className="text-sm font-bold" style={{ color: c.sub }}>
            {students.length > 0 ? Math.round((enrolledCount / students.length) * 100) : 0}%
          </p>
        </div>
        <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: c.light }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${students.length > 0 ? (enrolledCount / students.length) * 100 : 0}%`, backgroundColor: c.sub }} />
        </div>
        <p className="text-xs mt-1.5" style={{ color: c.body }}>
          {enrolledCount} of {students.length} students have face data enrolled
        </p>
      </div>

      {/* Student list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: c.txt, borderTopColor: 'transparent' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12" style={{ color: c.body }}>
          <User size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No students found.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(student => (
            <StudentRow key={student.id} student={student} token={token} onRefresh={load} />
          ))}
        </div>
      )}
    </div>
  );
}
