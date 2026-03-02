import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, CalendarDays, GraduationCap, ClipboardList,
  LogOut, Search, RefreshCw, CheckCircle2, AlertCircle, Menu,
  Shield, ChevronRight, Clock, TrendingUp,
} from 'lucide-react';
import { API_BASE as API } from '../../config';
import FaceBubble from '../../components/FaceBubble';
import DataTable  from '../../components/DataTable';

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


function Td({ children }) { return <td className="px-4 py-3" style={{ color: c.txt }}>{children}</td>; }

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm flex items-center gap-4" style={{ border: `1.5px solid ${c.sub}` }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: color + '22' }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold" style={{ color: c.txt }}>{value}</p>
        <p className="text-sm font-medium" style={{ color: c.body }}>{label}</p>
      </div>
    </div>
  );
}

function Loader() {
  return <div className="flex items-center justify-center py-16">
    <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: c.txt, borderTopColor: 'transparent' }} />
  </div>;
}

function SectionHeader({ title, icon: Icon, onRefresh, search, setSearch, placeholder }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex items-center gap-2 flex-1">
        <Icon size={20} style={{ color: c.deep }} />
        <h2 className="text-lg font-bold" style={{ color: c.txt }}>{title}</h2>
      </div>
      <div className="flex items-center gap-2">
        {search !== undefined && (
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: c.deep }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={placeholder}
              className="pl-8 pr-3 py-2 rounded-lg text-sm outline-none w-48"
              style={{ border: `1.5px solid ${c.txt}`, color: c.txt }} />
          </div>
        )}
        <button onClick={onRefresh} className="p-2 rounded-lg hover:bg-gray-100" style={{ color: c.deep }}><RefreshCw size={15} /></button>
      </div>
    </div>
  );
}

/* ── Overview ─────────────────────────────────────────────────────────────── */
function Overview({ token }) {
  const [events, setEvents]         = useState([]);
  const [students, setStudents]     = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/events', token),
      apiFetch('/students', token),
      apiFetch('/attendances', token),
    ]).then(([ev, st, at]) => {
      setEvents(ev.status === 'fulfilled' ? ev.value : []);
      setStudents(st.status === 'fulfilled' ? st.value : []);
      setAttendances(at.status === 'fulfilled' ? at.value : []);
      setLoading(false);
    });
  }, [token]);

  if (loading) return <Loader />;

  const now = new Date();
  const upcoming = events.filter(e => new Date(e.start_time) > now)
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time)).slice(0, 5);
  const recent = [...attendances]
    .sort((a, b) => new Date(b.check_in_time) - new Date(a.check_in_time)).slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard icon={CalendarDays}  label="Total Events"     value={events.length}      color="#0B3D2E" />
        <StatCard icon={GraduationCap} label="Students"         value={students.length}    color="#2563eb" />
        <StatCard icon={ClipboardList} label="Attendance Logs"  value={attendances.length} color="#ea580c" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Events */}
        <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Upcoming Events</h3>
          </div>
          {upcoming.length === 0
            ? <p className="text-sm text-center py-6" style={{ color: c.body }}>No upcoming events.</p>
            : <div className="space-y-2">
                {upcoming.map(ev => {
                  const d = new Date(ev.start_time);
                  return (
                    <div key={ev.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl" style={{ backgroundColor: c.bg }}>
                      <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: c.sub }}>
                        <span className="text-xs font-bold leading-none">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-base font-extrabold leading-tight">{d.getDate()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: c.txt }}>{ev.name}</p>
                        <p className="text-xs truncate" style={{ color: c.body }}>{ev.location}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
          }
        </div>

        {/* Recent Check-ins */}
        <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Recent Check-ins</h3>
          </div>
          {recent.length === 0
            ? <p className="text-sm text-center py-6" style={{ color: c.body }}>No check-ins yet.</p>
            : <div className="space-y-2">
                {recent.map(r => (
                  <div key={r.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl" style={{ backgroundColor: c.bg }}>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: c.txt }}>{r.student?.name ?? `Student #${r.student_id}`}</p>
                      <p className="text-xs truncate" style={{ color: c.body }}>{r.event?.name ?? `Event #${r.event_id}`}</p>
                    </div>
                    <span className="text-xs ml-2 flex-shrink-0" style={{ color: c.deep }}>
                      {r.check_in_time ? new Date(r.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </span>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>
    </div>
  );
}

/* ── Events (read-only) ───────────────────────────────────────────────────── */
function EventsSection({ token }) {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/events', token).then(setEvents).finally(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const filtered = events.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Events" icon={CalendarDays} onRefresh={load} search={search} setSearch={setSearch} placeholder="Search events…" />
      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'name',       label: 'Name'        },
            { key: 'location',   label: 'Location'    },
            { key: 'start_time', label: 'Start'       },
            { key: 'end_time',   label: 'End'         },
            { key: 'description', label: 'Description' },
          ]}
          data={filtered}
          renderRow={ev => (
            <tr key={ev.id} className="hover:bg-gray-50">
              <Td><span className="font-medium">{ev.name}</span></Td>
              <Td>{ev.location}</Td>
              <Td>{new Date(ev.start_time).toLocaleString()}</Td>
              <Td>{new Date(ev.end_time).toLocaleString()}</Td>
              <Td><span className="text-xs" style={{ color: c.body }}>{ev.description || '—'}</span></Td>
            </tr>
          )}
          empty="No events found."
        />
      )}
    </div>
  );
}

/* ── Attendance (read-only) ───────────────────────────────────────────────── */
function AttendanceSection({ token }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/attendances', token).then(setRecords).finally(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const filtered = records.filter(r =>
    r.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.event?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Attendance Logs" icon={ClipboardList} onRefresh={load} search={search} setSearch={setSearch} placeholder="Search…" />
      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'student.name',    label: 'Student'    },
            { key: 'student.student_number', label: 'Student No.' },
            { key: 'event.name',      label: 'Event'      },
            { key: 'check_in_time',   label: 'Check In'   },
            { key: 'check_out_time',  label: 'Check Out'  },
            { label: 'RFID', sortable: false },
            { label: 'Face', sortable: false },
          ]}
          data={filtered}
          renderRow={r => (
            <tr key={r.id} className="hover:bg-gray-50">
              <Td><span className="font-medium">{r.student?.name ?? `#${r.student_id}`}</span></Td>
              <Td><code className="text-xs px-1 py-0.5 rounded" style={{ backgroundColor: c.light, color: c.sub }}>{r.student?.student_number ?? '—'}</code></Td>
              <Td>{r.event?.name ?? `Event #${r.event_id}`}</Td>
              <Td>{r.check_in_time ? new Date(r.check_in_time).toLocaleString() : <span className="text-gray-400">—</span>}</Td>
              <Td>{r.check_out_time ? new Date(r.check_out_time).toLocaleString() : <span className="text-gray-400">—</span>}</Td>
              <Td>{r.verified_by_rfid ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-gray-300" />}</Td>
              <Td>{r.verified_by_face ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-gray-300" />}</Td>
            </tr>
          )}
          empty="No records found."
        />
      )}
    </div>
  );
}

/* ── Students (read-only) ─────────────────────────────────────────────────── */
function StudentsSection({ token }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/students', token).then(setStudents).finally(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_number?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Students" icon={GraduationCap} onRefresh={load} search={search} setSearch={setSearch} placeholder="Search students…" />
      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'name',           label: 'Name'         },
            { key: 'student_number', label: 'Student No.'  },
            { key: 'email',          label: 'Email'        },
            { label: 'RFID Tag',     sortable: false       },
            { label: 'Face Enrolled', sortable: false      },
          ]}
          data={filtered}
          renderRow={s => (
            <tr key={s.id} className="hover:bg-gray-50">
              <Td><span className="font-medium">{s.name}</span></Td>
              <Td><code className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: c.light, color: c.sub }}>{s.student_number}</code></Td>
              <Td>{s.email}</Td>
              <Td>{s.rfid_tag ? <code className="text-xs px-1 py-0.5 rounded" style={{ backgroundColor: c.light, color: c.sub }}>{s.rfid_tag}</code> : <span className="text-xs text-gray-400">—</span>}</Td>
              <Td>{s.face_enrolled ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-gray-300" />}</Td>
            </tr>
          )}
          empty="No students found."
        />
      )}
    </div>
  );
}

/* ── NAV ──────────────────────────────────────────────────────────────────── */
const NAV = [
  { id: 'overview',   label: 'Overview',        icon: LayoutDashboard },
  { id: 'events',     label: 'Events',          icon: CalendarDays    },
  { id: 'students',   label: 'Students',        icon: GraduationCap   },
  { id: 'attendance', label: 'Attendance Logs', icon: ClipboardList   },
];

/* ── Main Dashboard ───────────────────────────────────────────────────────── */
export default function FacultyDashboard({ user, token, onLogout }) {
  const [active, setActive]           = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const renderSection = () => {
    switch (active) {
      case 'overview':   return <Overview token={token} />;
      case 'events':     return <EventsSection token={token} />;
      case 'students':   return <StudentsSection token={token} />;
      case 'attendance': return <AttendanceSection token={token} />;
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
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight" style={{ color: c.txt }}>U-EventTrack</p>
              <p className="text-xs" style={{ color: c.deep }}>Faculty</p>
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
          <div className="ml-auto">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'rgba(11,61,46,0.15)', color: '#FFFFFF', border: '1px solid rgba(11,61,46,0.40)' }}>Faculty</span>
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
