import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import {
  Camera, CheckCircle2, XCircle, Loader2, Play, Square,
  CalendarDays, UserCheck, RefreshCw, AlertTriangle, Wifi, WifiOff,
  Maximize2, Minimize2,
} from 'lucide-react';

import { API_BASE as API, FACE_MODEL_URL as MODEL_URL, FACE_MATCH_THRESHOLD as MATCH_THRESHOLD, FACE_CONFIRM_FRAMES, TINY_INPUT_SIZE } from '../../config';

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

// ── Check-in Log Card ──────────────────────────────────────────────────────────
function CheckInCard({ rec }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
      style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
        style={{ backgroundColor: '#16a34a' }}>
        {rec.student?.name?.[0]?.toUpperCase() ?? '?'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate" style={{ color: c.txt }}>
          {rec.student?.name ?? rec.attendance?.student?.name ?? 'Unknown'}
        </p>
        <p className="text-xs" style={{ color: c.body }}>
          {rec.student?.student_number ?? ''} · {new Date(rec.time).toLocaleTimeString()}
        </p>
      </div>
      <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
    </div>
  );
}

// ── Match Overlay ──────────────────────────────────────────────────────────────
function MatchOverlay({ match, onCheckIn, loading }) {
  if (!match) return null;
  const pct = Math.round((1 - match.distance) * 100);
  const isConfident = pct >= 70;

  return (
    <div className="absolute bottom-3 left-3 right-3 rounded-xl p-3"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
          style={{ backgroundColor: isConfident ? '#16a34a' : '#ea580c' }}>
          {match.label[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white truncate">{match.label}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="flex-1 h-1.5 rounded-full bg-white/20">
              <div className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: isConfident ? '#22c55e' : '#f97316' }} />
            </div>
            <span className="text-xs font-semibold"
              style={{ color: isConfident ? '#86efac' : '#fdba74' }}>{pct}%</span>
          </div>
        </div>
        {isConfident && (
          <button onClick={onCheckIn} disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white flex-shrink-0 transition-all"
            style={{ backgroundColor: '#16a34a', opacity: loading ? 0.6 : 1 }}>
            {loading ? <Loader2 size={13} className="animate-spin" /> : <UserCheck size={13} />}
            Check In
          </button>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function FaceRecognition({ token }) {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const streamRef   = useRef(null);
  const rafRef      = useRef(null);   // requestAnimationFrame handle
  const busyRef     = useRef(false);  // guard: skip frame if previous detect still running
  const matcherRef  = useRef(null);
  const cameraRef   = useRef(null);   // ref for the camera wrapper div (fullscreen target)
  // Consecutive-frame confirmation: only accept a match after N frames in a row
  const streakRef   = useRef({ label: null, studentId: null, distance: 1, count: 0 });

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync fullscreen icon when user exits via Escape key or browser UI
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

  const [stage,      setStage]      = useState('init'); // init | ready | running | stopped
  const [modelMsg,   setModelMsg]   = useState('Loading AI models…');
  const [events,     setEvents]     = useState([]);
  const [eventId,    setEventId]    = useState('');
  const [enrolledN,  setEnrolledN]  = useState(0);
  const [match,      setMatch]      = useState(null); // { label, studentId, distance }
  const [checkIns,   setCheckIns]   = useState([]);
  const [checkedIds, setCheckedIds] = useState(new Set());
  const [checking,   setChecking]   = useState(false);
  const [fps,        setFps]        = useState(0);
  const fpsCountRef = useRef(0);

  // ── Load models + events + enrolled faces ────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        setModelMsg('Loading face detection models…');
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        setModelMsg('Loading enrolled faces…');
        const [evData, enrolled] = await Promise.all([
          apiFetch('/events', token),
          apiFetch('/students/faces', token),
        ]);

        setEvents(evData);
        if (evData.length > 0) setEventId(String(evData[0].id));
        setEnrolledN(enrolled.length);

        if (enrolled.length > 0) {
          const labeled = enrolled.map(s => {
            const raw = s.face_descriptor;
            // Support both multi-angle format [[…],[…],[…]] and legacy flat [f,f,…]
            const descs = Array.isArray(raw[0])
              ? raw.map(d => new Float32Array(d))
              : [new Float32Array(raw)];
            return new faceapi.LabeledFaceDescriptors(s.name, descs);
          });
          // Store student IDs alongside labels
          const studentMap = Object.fromEntries(enrolled.map(s => [s.name, s.id]));
          matcherRef.current = { matcher: new faceapi.FaceMatcher(labeled, MATCH_THRESHOLD), studentMap };
        }

        setStage('ready');
      } catch (e) {
        setModelMsg(`Error: ${e.message}`);
      }
    };
    init();
  }, [token]);

  // ── FPS counter ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      setFps(fpsCountRef.current);
      fpsCountRef.current = 0;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Start camera ─────────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (stage !== 'ready') return;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
    });
    streamRef.current = stream;
    videoRef.current.srcObject = stream;
    await new Promise(res => { videoRef.current.onloadedmetadata = res; });
    setStage('running');
  }, [stage]);

  // ── Detection loop (RAF + busy guard) ──────────────────────────────────────
  // requestAnimationFrame keeps the loop in sync with the browser's repaint
  // cycle. The busyRef guard ensures we never stack async detection calls —
  // if the GPU/CPU hasn't returned from the last inference, we simply skip
  // that frame and try again on the next paint (~16ms later).
  useEffect(() => {
    if (stage !== 'running') return;

    const tick = async () => {
      // Only run inference when the previous one has finished
      if (
        !busyRef.current &&
        videoRef.current?.readyState >= 2 &&
        canvasRef.current &&
        matcherRef.current
      ) {
        busyRef.current = true;
        try {
          const video = videoRef.current;
          const detection = await faceapi
            .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: TINY_INPUT_SIZE, scoreThreshold: 0.5 }))
            .withFaceLandmarks()
            .withFaceDescriptor();

          const dims = { width: video.videoWidth, height: video.videoHeight };
          faceapi.matchDimensions(canvasRef.current, dims);
          const ctx = canvasRef.current.getContext('2d');
          ctx.clearRect(0, 0, dims.width, dims.height);
          fpsCountRef.current += 1;

          if (detection) {
            const resized = faceapi.resizeResults(detection, dims);
            const result  = matcherRef.current.matcher.findBestMatch(detection.descriptor);

            // Consecutive-frame confirmation — eliminates single-frame false positives
            const streak = streakRef.current;
            if (result.label !== 'unknown' && result.label === streak.label) {
              streak.count += 1;
              streak.distance = result.distance;
            } else {
              streakRef.current = {
                label:     result.label !== 'unknown' ? result.label : null,
                studentId: result.label !== 'unknown' ? matcherRef.current.studentMap[result.label] : null,
                distance:  result.distance,
                count:     result.label !== 'unknown' ? 1 : 0,
              };
            }

            const confirmed = streak.count >= FACE_CONFIRM_FRAMES && streak.label !== null;
            const box       = resized.detection.box;

            ctx.lineWidth   = 2.5;
            ctx.strokeStyle = confirmed ? '#22c55e' : result.label !== 'unknown' ? '#facc15' : '#f97316';
            ctx.strokeRect(box.x, box.y, box.width, box.height);
            ctx.fillStyle   = confirmed
              ? 'rgba(34,197,94,0.15)'
              : result.label !== 'unknown'
                ? 'rgba(250,204,21,0.10)'
                : 'rgba(249,115,22,0.10)';
            ctx.fillRect(box.x, box.y, box.width, box.height);

            if (confirmed) {
              setMatch({ label: streak.label, studentId: streak.studentId, distance: streak.distance });
            } else {
              setMatch(null);
            }
          } else {
            streakRef.current = { label: null, studentId: null, distance: 1, count: 0 };
            setMatch(null);
          }
        } finally {
          busyRef.current = false;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      busyRef.current = false;
    };
  }, [stage]);

  // ── Stop camera ──────────────────────────────────────────────────────────────
  const stopCamera = () => {
    cancelAnimationFrame(rafRef.current);
    busyRef.current = false;
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setMatch(null);
    setStage('ready');
  };

  // ── Check-in ─────────────────────────────────────────────────────────────────
  const checkIn = async () => {
    if (!match || !eventId || checking) return;
    if (checkedIds.has(match.studentId)) {
      alert(`${match.label} is already checked in for this session.`);
      return;
    }
    setChecking(true);
    try {
      const data = await apiFetch('/attendance/face-checkin', token, {
        method: 'POST',
        body: JSON.stringify({ student_id: match.studentId, event_id: eventId }),
      });
      setCheckedIds(prev => new Set([...prev, match.studentId]));
      setCheckIns(prev => [{
        student:    { name: match.label },
        attendance: data.attendance,
        time:       new Date().toISOString(),
      }, ...prev.slice(0, 19)]);
    } catch (e) {
      alert(e.message);
    } finally {
      setChecking(false);
    }
  };

  // ── Reload enrolled faces when token changes ─────────────────────────────────
  const reloadFaces = async () => {
    try {
      const enrolled = await apiFetch('/students/faces', token);
      setEnrolledN(enrolled.length);
      if (enrolled.length > 0) {
        const labeled = enrolled.map(s => {
          const raw   = s.face_descriptor;
          const descs = Array.isArray(raw[0])
            ? raw.map(d => new Float32Array(d))
            : [new Float32Array(raw)];
          return new faceapi.LabeledFaceDescriptors(s.name, descs);
        });
        const studentMap = Object.fromEntries(enrolled.map(s => [s.name, s.id]));
        matcherRef.current = { matcher: new faceapi.FaceMatcher(labeled, MATCH_THRESHOLD), studentMap };
      } else {
        matcherRef.current = null;
      }
    } catch (e) {
      alert('Failed to reload faces: ' + e.message);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  const isRunning = stage === 'running';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Camera size={20} style={{ color: c.deep }} />
        <h2 className="text-lg font-bold" style={{ color: c.txt }}>Face Recognition Attendance</h2>
      </div>

      {/* Loading / init state */}
      {stage === 'init' && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm" style={{ border: `1px solid ${c.soft}` }}>
          <Loader2 size={36} className="mx-auto mb-3 animate-spin" style={{ color: c.deep }} />
          <p className="font-semibold" style={{ color: c.txt }}>{modelMsg}</p>
          <p className="text-xs mt-1" style={{ color: c.body }}>This may take a moment on first load</p>
        </div>
      )}

      {(stage === 'ready' || stage === 'running' || stage === 'stopped') && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* ── Camera Panel ── */}
          <div className="xl:col-span-2 space-y-4">

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white shadow-sm"
              style={{ border: `1px solid ${c.soft}` }}>
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: c.sub }}>
                  Active Event
                </label>
                <select value={eventId} onChange={e => setEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ border: `1.5px solid ${c.txt}`, color: c.txt }}>
                  {events.length === 0 && <option value="">No events available</option>}
                  {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: c.txt }}>{enrolledN}</p>
                  <p className="text-xs" style={{ color: c.body }}>Enrolled</p>
                </div>
                <div className="w-px h-8" style={{ backgroundColor: c.soft }} />
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: c.txt }}>{checkIns.length}</p>
                  <p className="text-xs" style={{ color: c.body }}>Checked In</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={reloadFaces} title="Reload enrolled faces"
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors" style={{ color: c.deep }}>
                  <RefreshCw size={16} />
                </button>

                {!isRunning ? (
                  <button onClick={startCamera} disabled={enrolledN === 0 || !eventId}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
                    style={{ backgroundColor: enrolledN === 0 || !eventId ? '#9ca3af' : c.txt,
                             cursor: enrolledN === 0 || !eventId ? 'not-allowed' : 'pointer' }}>
                    <Play size={15} /> Start Camera
                  </button>
                ) : (
                  <button onClick={stopCamera}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
                    style={{ backgroundColor: '#dc2626' }}>
                    <Square size={15} /> Stop
                  </button>
                )}
              </div>
            </div>

            {enrolledN === 0 && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa' }}>
                <AlertTriangle size={18} className="text-orange-500 flex-shrink-0" />
                <p className="text-sm" style={{ color: '#92400e' }}>
                  No face data enrolled. Go to <strong>Face Enrollment</strong> to enroll students first.
                </p>
              </div>
            )}

            {/* Camera feed */}
            <div ref={cameraRef} className="relative rounded-2xl overflow-hidden bg-gray-900"
              style={{ aspectRatio: '4/3', border: `2px solid ${isRunning ? c.txt : c.soft}` }}>
              <video ref={videoRef} autoPlay muted playsInline
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }} />
              <canvas ref={canvasRef}
                className="absolute inset-0 w-full h-full"
                style={{ pointerEvents: 'none', transform: 'scaleX(-1)' }} />

              {/* Idle overlay */}
              {!isRunning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center"
                  style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
                  <Camera size={48} className="mb-3 opacity-40 text-white" />
                  <p className="text-white/60 text-sm">Camera is stopped</p>
                  {enrolledN > 0 && eventId &&
                    <p className="text-white/40 text-xs mt-1">Press Start Camera to begin</p>}
                </div>
              )}

              {/* Running status strip */}
              {isRunning && (
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: 'rgba(22,163,74,0.85)', color: 'white' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    LIVE
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: 'white' }}>
                      {fps} fps
                    </div>
                    <button onClick={toggleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                      className="p-1.5 rounded-full transition-colors"
                      style={{ backgroundColor: 'rgba(0,0,0,0.55)', color: 'white' }}>
                      {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Fullscreen button when camera is idle */}
              {!isRunning && (
                <button onClick={toggleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  className="absolute top-3 right-3 p-1.5 rounded-full transition-colors"
                  style={{ backgroundColor: 'rgba(0,0,0,0.45)', color: 'white' }}>
                  {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              )}

              {/* Match result */}
              {isRunning && <MatchOverlay match={match} onCheckIn={checkIn} loading={checking} />}
            </div>
          </div>

          {/* ── Check-In Log ── */}
          <div className="rounded-2xl bg-white shadow-sm overflow-hidden"
            style={{ border: `1px solid ${c.soft}` }}>
            <div className="px-4 py-3 border-b flex items-center justify-between"
              style={{ borderColor: c.soft, backgroundColor: c.bg }}>
              <div className="flex items-center gap-2">
                <UserCheck size={16} style={{ color: c.deep }} />
                <p className="font-semibold text-sm" style={{ color: c.txt }}>Check-In Log</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                style={{ backgroundColor: c.light, color: c.sub }}>{checkIns.length}</span>
            </div>

            <div className="p-3 space-y-2 overflow-y-auto" style={{ maxHeight: 480 }}>
              {checkIns.length === 0 ? (
                <div className="text-center py-10">
                  <UserCheck size={32} className="mx-auto mb-2 opacity-20" style={{ color: c.deep }} />
                  <p className="text-xs" style={{ color: c.body }}>No check-ins yet this session</p>
                </div>
              ) : (
                checkIns.map((rec, i) => <CheckInCard key={i} rec={rec} />)
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
