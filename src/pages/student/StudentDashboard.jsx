import { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays, ClipboardList, LogOut, CheckCircle2, AlertCircle,
  Menu, GraduationCap, Clock, MapPin, User,
} from 'lucide-react';
import { API_BASE as API } from '../../config';
import FaceBubble from '../../components/FaceBubble';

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
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
  }).then(async (r) => {
    const ct = r.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await r.json() : await r.text();
    if (!r.ok) throw new Error(data?.message || data || 'Request failed');
    return data;
  });
}

function Loader() {
  return <div className="flex items-center justify-center py-16">
    <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: c.txt, borderTopColor: 'transparent' }} />
  </div>;
}

const NAV = [
  { id: 'events',     label: 'Events',       icon: CalendarDays  },
  { id: 'attendance', label: 'My Attendance', icon: ClipboardList },
  { id: 'profile',    label: 'My Profile',    icon: User          },
];

/* ── Upcoming Events ──────────────────────────────────────────────────────── */
function EventsView({ token }) {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('upcoming'); // 'upcoming' | 'past'

  useEffect(() => {
    apiFetch('/events', token).then(setEvents).finally(() => setLoading(false));
  }, [token]);

  const now = new Date();
  const upcoming = events.filter(e => new Date(e.start_time) > now).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  const past     = events.filter(e => new Date(e.start_time) <= now).sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
  const list     = tab === 'upcoming' ? upcoming : past;

  if (loading) return <Loader />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <CalendarDays size={22} style={{ color: c.sub }} />
        <h2 className="text-xl font-bold" style={{ color: c.txt }}>Events</h2>
      </div>

      <div className="flex gap-2">
        {['upcoming', 'past'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold transition-colors capitalize"
            style={{ backgroundColor: tab === t ? c.txt : c.light, color: tab === t ? '#fff' : c.sub }}>
            {t} ({t === 'upcoming' ? upcoming.length : past.length})
          </button>
        ))}
      </div>

      {list.length === 0
        ? (
          <div className="rounded-2xl bg-white p-10 text-center" style={{ border: `1.5px solid ${c.sub}` }}>
            <CalendarDays size={36} className="mx-auto mb-3" style={{ color: c.mid }} />
            <p className="text-sm font-medium" style={{ color: c.body }}>
              {tab === 'upcoming' ? 'No upcoming events scheduled.' : 'No past events.'}
            </p>
          </div>
        )
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map(ev => {
              const start = new Date(ev.start_time);
              const end   = new Date(ev.end_time);
              const isPast = start <= now;
              return (
                <div key={ev.id} className="rounded-2xl bg-white shadow-sm overflow-hidden"
                  style={{ border: `1.5px solid ${c.sub}` }}>
                  {/* Color bar */}
                  <div className="h-1.5" style={{ backgroundColor: isPast ? c.mid : c.sub }} />
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 text-white shadow-sm"
                        style={{ backgroundColor: isPast ? c.deep : c.sub }}>
                        <span className="text-xs font-bold leading-none">{start.toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-xl font-extrabold leading-tight">{start.getDate()}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-base leading-snug" style={{ color: c.txt }}>{ev.name}</h3>
                        {ev.description && <p className="text-xs mt-1 line-clamp-2" style={{ color: c.body }}>{ev.description}</p>}
                        <div className="flex flex-col gap-1 mt-3">
                          <div className="flex items-center gap-1.5">
                            <MapPin size={12} style={{ color: c.deep }} />
                            <span className="text-xs" style={{ color: c.body }}>{ev.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} style={{ color: c.deep }} />
                            <span className="text-xs" style={{ color: c.body }}>
                              {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –
                              {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      }
    </div>
  );
}

/* ── My Attendance ────────────────────────────────────────────────────────── */
function AttendanceView({ token, user }) {
  const [records, setRecords] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/attendances', token),
      apiFetch('/students', token),
    ]).then(([att, sts]) => {
      const allAttendance = att.status === 'fulfilled' ? att.value : [];
      const allStudents   = sts.status === 'fulfilled' ? sts.value : [];

      // Match this user's account to a student record by email
      const myStudent = allStudents.find(s => s.email?.toLowerCase() === user.email?.toLowerCase());
      setStudent(myStudent || null);

      if (myStudent) {
        setRecords(allAttendance.filter(a => a.student_id === myStudent.id)
          .sort((a, b) => new Date(b.check_in_time) - new Date(a.check_in_time)));
      } else {
        setRecords([]);
      }
      setLoading(false);
    });
  }, [token, user.email]);

  if (loading) return <Loader />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ClipboardList size={22} style={{ color: c.sub }} />
        <h2 className="text-xl font-bold" style={{ color: c.txt }}>My Attendance</h2>
      </div>

      {!student ? (
        <div className="rounded-2xl bg-white p-8 text-center" style={{ border: `1.5px solid ${c.sub}` }}>
          <GraduationCap size={36} className="mx-auto mb-3" style={{ color: c.mid }} />
          <p className="font-semibold text-sm" style={{ color: c.txt }}>No student record linked</p>
          <p className="text-xs mt-1" style={{ color: c.body }}>Your account ({user.email}) is not linked to a student record yet. Contact your administrator.</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Events', value: records.length, color: c.sub },
              { label: 'RFID Verified', value: records.filter(r => r.verified_by_rfid).length, color: '#2563eb' },
              { label: 'Face Verified', value: records.filter(r => r.verified_by_face).length, color: '#16a34a' },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-2xl bg-white p-4 text-center shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
                <p className="text-2xl font-bold" style={{ color }}>{value}</p>
                <p className="text-xs mt-0.5 font-medium" style={{ color: c.body }}>{label}</p>
              </div>
            ))}
          </div>

          {records.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center" style={{ border: `1.5px solid ${c.sub}` }}>
              <ClipboardList size={36} className="mx-auto mb-3" style={{ color: c.mid }} />
              <p className="text-sm" style={{ color: c.body }}>No attendance records yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map(r => (
                <div key={r.id} className="rounded-2xl bg-white p-4 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm" style={{ color: c.txt }}>{r.event?.name ?? `Event #${r.event_id}`}</p>
                      <p className="text-xs mt-0.5" style={{ color: c.body }}>{r.event?.location}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs" style={{ color: c.deep }}>
                          In: {r.check_in_time ? new Date(r.check_in_time).toLocaleString() : '—'}
                        </span>
                        {r.check_out_time && (
                          <span className="text-xs" style={{ color: c.deep }}>
                            Out: {new Date(r.check_out_time).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <div className="flex flex-col items-center gap-0.5">
                        {r.verified_by_rfid
                          ? <CheckCircle2 size={18} className="text-green-500" />
                          : <AlertCircle size={18} className="text-gray-300" />}
                        <span className="text-xs" style={{ color: c.deep }}>RFID</span>
                      </div>
                      <div className="flex flex-col items-center gap-0.5">
                        {r.verified_by_face
                          ? <CheckCircle2 size={18} className="text-green-500" />
                          : <AlertCircle size={18} className="text-gray-300" />}
                        <span className="text-xs" style={{ color: c.deep }}>Face</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ── Profile ──────────────────────────────────────────────────────────────── */
function ProfileView({ user, token }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/students', token).then(students => {
      setStudent(students.find(s => s.email?.toLowerCase() === user.email?.toLowerCase()) || null);
    }).finally(() => setLoading(false));
  }, [token, user.email]);

  return (
    <div className="space-y-4 max-w-lg">
      <div className="flex items-center gap-3">
        <User size={22} style={{ color: c.sub }} />
        <h2 className="text-xl font-bold" style={{ color: c.txt }}>My Profile</h2>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
            style={{ backgroundColor: c.sub }}>{user.name?.[0]?.toUpperCase()}</div>
          <div>
            <h3 className="text-lg font-bold" style={{ color: c.txt }}>{user.name}</h3>
            <p className="text-sm" style={{ color: c.body }}>{user.email}</p>
            <span className="inline-flex mt-1 items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>student</span>
          </div>
        </div>

        {loading ? <Loader /> : student ? (
          <div className="space-y-3 pt-4 border-t" style={{ borderColor: c.sub }}>
            <h4 className="text-xs font-bold uppercase tracking-widest" style={{ color: c.deep }}>Student Record</h4>
            {[
              { label: 'Student Number', value: student.student_number },
              { label: 'RFID Tag',       value: student.rfid_tag || 'Not assigned' },
              { label: 'Face Enrolled',  value: student.face_enrolled ? 'Yes ✓' : 'Not enrolled' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b" style={{ borderColor: c.light }}>
                <span className="text-xs font-semibold" style={{ color: c.body }}>{label}</span>
                <span className="text-sm font-medium" style={{ color: c.txt }}>{value}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="pt-4 border-t text-center" style={{ borderColor: c.sub }}>
            <p className="text-sm" style={{ color: c.body }}>No student record linked to your email address.</p>
            <p className="text-xs mt-1" style={{ color: c.deep }}>Contact your administrator to link your account.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main Dashboard ───────────────────────────────────────────────────────── */
export default function StudentDashboard({ user, token, onLogout }) {
  const [active, setActive]           = useState('events');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const renderSection = () => {
    switch (active) {
      case 'events':     return <EventsView token={token} />;
      case 'attendance': return <AttendanceView token={token} user={user} />;
      case 'profile':    return <ProfileView user={user} token={token} />;
      default:           return null;
    }
  };

  const currentNav = NAV.find(n => n.id === active);

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: c.bg }}>
      <>
        {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        <aside className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 lg:z-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          style={{ width: 240, backgroundColor: '#FFFFFF', borderRight: `1px solid ${c.txt}` }}>

          <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: c.txt }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.txt }}>
              <GraduationCap size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight" style={{ color: c.txt }}>U-EventTrack</p>
              <p className="text-xs" style={{ color: c.deep }}>Student Portal</p>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
              {NAV.map(({ id, label, icon: Icon }) => {
                const isActive = active === id;
                return (
                  <button key={id} onClick={() => { setActive(id); setSidebarOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                    style={{ backgroundColor: isActive ? 'rgba(11,61,46,0.10)' : 'transparent', color: isActive ? c.txt : c.body, fontWeight: isActive ? 700 : 500 }}>
                    <Icon size={17} style={{ color: isActive ? c.txt : '#9ca3af' }} />
                    {label}
                    {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.txt }} />}
                  </button>
                );
              })}
            </nav>

            <div className="px-4 py-3 border-t" style={{ borderColor: c.txt }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ backgroundColor: c.txt }}>{user.name?.[0]?.toUpperCase()}</div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: c.txt }}>{user.name}</p>
                  <p className="text-xs truncate" style={{ color: c.body }}>{user.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 pb-5 pt-3 border-t" style={{ borderColor: c.txt }}>
            <button onClick={() => setShowLogoutConfirm(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90"
              style={{ backgroundColor: '#dc2626', color: '#fff' }}>
              <LogOut size={15} /> Log Out
            </button>
          </div>
        </aside>
      </>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-4 px-6 py-4 border-b sticky top-0 z-20" style={{ borderColor: 'rgba(255,255,255,0.12)', backgroundColor: '#0B3D2E' }}>
          <button className="lg:hidden p-1.5 rounded-lg hover:bg-white/10" onClick={() => setSidebarOpen(true)} style={{ color: 'rgba(255,255,255,0.70)' }}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            {currentNav && <currentNav.icon size={18} style={{ color: '#FFFFFF' }} />}
            <h1 className="text-base font-bold" style={{ color: '#FFFFFF' }}>{currentNav?.label}</h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm font-medium hidden sm:block" style={{ color: 'rgba(255,255,255,0.70)' }}>
              Welcome, {user.name.split(' ')[0]}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'rgba(11,61,46,0.15)', color: '#FFFFFF', border: '1px solid rgba(11,61,46,0.40)' }}>Student</span>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">{renderSection()}</main>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full max-w-xs rounded-2xl bg-white shadow-2xl" style={{ border: `1.5px solid ${c.sub}` }}>
            <div className="flex flex-col items-center gap-3 px-6 pt-8 pb-5 text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mb-1" style={{ backgroundColor: '#fef2f2' }}>
                <LogOut size={26} style={{ color: '#dc2626' }} />
              </div>
              <h3 className="text-base font-bold" style={{ color: c.txt }}>Log Out</h3>
              <p className="text-sm leading-relaxed" style={{ color: c.body }}>You will be signed out of U-EventTrack.</p>
            </div>
            <div className="flex gap-2 px-5 pb-6">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-2.5 rounded-xl text-sm font-medium border hover:bg-gray-50"
                style={{ borderColor: c.txt, color: c.body }}>Cancel</button>
              <button onClick={onLogout} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90"
                style={{ backgroundColor: '#dc2626' }}>Log Out</button>
            </div>
          </div>
        </div>
      )}
      <FaceBubble token={token} showEnroll={false} />
    </div>
  );
}
