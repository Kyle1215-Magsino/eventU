import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LayoutDashboard, CalendarDays, Users, GraduationCap, ClipboardList,
  LogOut, Plus, Pencil, Archive, RotateCcw, X, ChevronRight, Search, RefreshCw,
  TrendingUp, Activity, CheckCircle2, AlertCircle, Menu, Bell, Shield,
  Scan, Camera, BarChart3, UserCheck, Clock,
} from 'lucide-react';
import FaceEnrollment from './FaceEnrollment';
import FaceRecognition from './FaceRecognition';
import { API_BASE as API } from '../../config';
import FaceBubble from '../../components/FaceBubble';
import DataTable  from '../../components/DataTable';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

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

const ROLE_COLORS = {
  admin:       { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' },
  faculty:     { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' },
  staff:       { bg: '#fdf4ff', text: '#9333ea', border: '#e9d5ff' },
  coordinator: { bg: '#fff7ed', text: '#ea580c', border: '#fed7aa' },
  student:     { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' },
  guest:       { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' },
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
    if (!r.ok) throw new Error(data?.message || data || 'Request failed');
    return data;
  });
}

// ── Reusable Modal ─────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
        style={{ border: `1.5px solid ${c.sub}` }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: c.sub }}>
          <h3 className="font-bold text-base" style={{ color: c.txt }}>{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" style={{ color: c.body }}>
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ── Confirm Dialog ───────────────────────────────────────────────────────────────
function ConfirmDialog({ title, message, confirmLabel, confirmColor, icon: Icon, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}>
      <div className="w-full max-w-xs rounded-2xl bg-white shadow-2xl overflow-hidden"
        style={{ border: `1.5px solid ${c.sub}` }}>
        <div className="flex flex-col items-center gap-3 px-6 pt-8 pb-5 text-center">
          {Icon && (
            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-1"
              style={{ backgroundColor: `${confirmColor}22` }}>
              <Icon size={26} style={{ color: confirmColor }} />
            </div>
          )}
          <h3 className="text-base font-bold" style={{ color: c.txt }}>{title}</h3>
          {message && <p className="text-sm leading-relaxed" style={{ color: c.body }}>{message}</p>}
        </div>
        <div className="flex gap-2 px-5 pb-6">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors hover:bg-gray-50"
            style={{ borderColor: c.mid, color: c.body }}>
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: confirmColor }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function useConfirm() {
  const [state, setState] = useState(null);
  const ask = useCallback((opts) => new Promise(resolve => setState({ ...opts, resolve })), []);
  const handle = (result) => { state?.resolve(result); setState(null); };
  const dialog = state ? (
    <ConfirmDialog
      title={state.title}
      message={state.message}
      confirmLabel={state.confirmLabel || 'Confirm'}
      confirmColor={state.confirmColor || c.txt}
      icon={state.icon}
      onConfirm={() => handle(true)}
      onCancel={() => handle(false)}
    />
  ) : null;
  return [dialog, ask];
}

// ── Form Field ─────────────────────────────────────────────────────────────────
function Field({ label, hint, error, children }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold uppercase tracking-wide" style={{ color: c.sub }}>
        {label}{hint && <span className="ml-1.5 normal-case font-normal" style={{ color: c.deep }}>({hint})</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input {...props}
      className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all focus:ring-2"
      style={{ border: `1.5px solid ${c.txt}`, color: c.txt, backgroundColor: '#F9F6EE',
        '--tw-ring-color': c.deep }} />
  );
}

function Select({ children, ...props }) {
  return (
    <select {...props}
      className="w-full px-3 py-2 rounded-lg text-sm outline-none"
      style={{ border: `1.5px solid ${c.txt}`, color: c.txt, backgroundColor: '#F9F6EE' }}>
      {children}
    </select>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm flex items-center gap-4"
      style={{ border: `1.5px solid ${c.sub}` }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: color + '22' }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold" style={{ color: c.txt }}>{value}</p>
        <p className="text-sm font-medium" style={{ color: c.body }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: c.deep }}>{sub}</p>}
      </div>
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const style = ROLE_COLORS[role] || ROLE_COLORS.guest;
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
      style={{ backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}` }}>
      {role}
    </span>
  );
}



function Td({ children, className = '' }) {
  return <td className={`px-4 py-3 ${className}`} style={{ color: c.txt }}>{children}</td>;
}

function ActionBtn({ onClick, icon: Icon, color, title }) {
  return (
    <button onClick={onClick} title={title}
      className="p-1.5 rounded-lg transition-colors hover:opacity-80"
      style={{ backgroundColor: color + '18', color }}>
      <Icon size={14} />
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTIONS
// ══════════════════════════════════════════════════════════════════════════════

// ── Overview / Analytics ──────────────────────────────────────────────────────
function Overview({ token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch('/events', token),
      apiFetch('/students', token),
      apiFetch('/users', token),
      apiFetch('/attendances', token),
    ]).then(([ev, st, us, at]) => {
      setData({
        events:      ev.status === 'fulfilled' ? ev.value : [],
        students:    st.status === 'fulfilled' ? st.value : [],
        users:       us.status === 'fulfilled' ? us.value : [],
        attendances: at.status === 'fulfilled' ? at.value : [],
      });
      setLoading(false);
    });
  }, [token]);

  const analytics = useMemo(() => {
    if (!data) return null;
    const { events, students, users, attendances } = data;

    // Attendance last 7 days
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-CA'); // YYYY-MM-DD
    });
    const byDay = Object.fromEntries(days.map(d => [d, 0]));
    attendances.forEach(a => {
      const day = a.check_in_time?.slice(0, 10);
      if (day && byDay[day] !== undefined) byDay[day]++;
    });
    const dailyCounts = days.map(d => ({ label: new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }), count: byDay[d] }));

    // Top events by attendance
    const eventMap = {};
    attendances.forEach(a => {
      const name = a.event?.name || `Event #${a.event_id}`;
      eventMap[name] = (eventMap[name] || 0) + 1;
    });
    const topEvents = Object.entries(eventMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Verification breakdown
    const rfid = attendances.filter(a => a.verified_by_rfid).length;
    const face = attendances.filter(a => a.verified_by_face).length;
    const manual = attendances.filter(a => !a.verified_by_rfid && !a.verified_by_face).length;

    // Face enrolled students
    const enrolled = students.filter(s => s.face_enrolled).length;

    // Upcoming events (future start_time)
    const now = new Date();
    const upcoming = events
      .filter(e => new Date(e.start_time) > now)
      .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
      .slice(0, 4);

    // Recent check-ins
    const recent = [...attendances]
      .sort((a, b) => new Date(b.check_in_time) - new Date(a.check_in_time))
      .slice(0, 5);

    // Role breakdown
    const roleMap = {};
    users.forEach(u => { roleMap[u.role] = (roleMap[u.role] || 0) + 1; });

    return { dailyCounts, topEvents, rfid, face, manual, enrolled, upcoming, recent, roleMap };
  }, [data]);

  if (loading) return <Loader />;
  const a = analytics;
  const total = data.attendances.length;

  return (
    <div className="space-y-5">

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={CalendarDays}  label="Events"          value={data.events.length}      color="#0B3D2E" sub={`${a.upcoming.length} upcoming`} />
        <StatCard icon={GraduationCap} label="Students"        value={data.students.length}    color="#2563eb" sub={`${a.enrolled} face-enrolled`} />
        <StatCard icon={Users}         label="System Users"    value={data.users.length}       color="#9333ea" sub={`${Object.keys(a.roleMap).length} roles`} />
        <StatCard icon={ClipboardList} label="Attendance Logs" value={total}                   color="#ea580c" sub="all time" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Attendance last 7 days ── */}
        <div className="lg:col-span-2 rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Attendance — Last 7 Days</h3>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={a.dailyCounts} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.light} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: c.body }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: c.body }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: `1.5px solid ${c.sub}`, fontSize: 12 }}
                cursor={{ fill: c.light }}
              />
              <Bar dataKey="count" name="Check-ins" fill={c.sub} radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ── Verification Breakdown ── */}
        <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-2">
            <UserCheck size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Verification Method</h3>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={[
                  { name: 'RFID',   value: a.rfid   || 0 },
                  { name: 'Face',   value: a.face   || 0 },
                  { name: 'Manual', value: a.manual || 0 },
                ]}
                cx="50%" cy="50%"
                innerRadius={42} outerRadius={65}
                paddingAngle={3}
                dataKey="value"
              >
                <Cell fill="#2563eb" />
                <Cell fill="#16a34a" />
                <Cell fill="#9333ea" />
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: `1.5px solid ${c.sub}`, fontSize: 12 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-xs text-center -mt-1" style={{ color: c.deep }}>{total} total check-ins</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ── Top Events by Attendance ── */}
        <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Top Events by Attendance</h3>
          </div>
          {a.topEvents.length === 0
            ? <p className="text-sm text-center py-6" style={{ color: c.body }}>No attendance data yet.</p>
            : <ResponsiveContainer width="100%" height={Math.max(a.topEvents.length * 44, 140)}>
                <BarChart
                  layout="vertical"
                  data={a.topEvents.map(([name, count]) => ({ name: name.length > 22 ? name.slice(0, 22) + '…' : name, count }))}
                  margin={{ top: 0, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={c.light} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: c.body }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: c.txt }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: `1.5px solid ${c.sub}`, fontSize: 12 }} cursor={{ fill: c.light }} />
                  <Bar dataKey="count" name="Attendees" fill={c.sub} radius={[0, 6, 6, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

        {/* ── Upcoming Events ── */}
        <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
          <div className="flex items-center gap-2 mb-5">
            <Clock size={18} style={{ color: c.sub }} />
            <h3 className="font-bold text-sm" style={{ color: c.txt }}>Upcoming Events</h3>
          </div>
          {a.upcoming.length === 0
            ? <p className="text-sm text-center py-6" style={{ color: c.body }}>No upcoming events.</p>
            : <div className="space-y-2">
                {a.upcoming.map(ev => {
                  const d = new Date(ev.start_time);
                  return (
                    <div key={ev.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl" style={{ backgroundColor: c.bg }}>
                      <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center flex-shrink-0 text-white"
                        style={{ backgroundColor: c.sub }}>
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
      </div>

      {/* ── Recent Check-ins ── */}
      <div className="rounded-2xl bg-white p-5 shadow-sm" style={{ border: `1.5px solid ${c.sub}` }}>
        <div className="flex items-center gap-2 mb-4">
          <Activity size={18} style={{ color: c.sub }} />
          <h3 className="font-bold text-sm" style={{ color: c.txt }}>Recent Check-ins</h3>
        </div>
        {a.recent.length === 0
          ? <p className="text-sm text-center py-6" style={{ color: c.body }}>No check-ins yet.</p>
          : <DataTable
              columns={[
                { key: 'student.name', label: 'Student' },
                { key: 'event.name',   label: 'Event'   },
                { key: 'check_in_time', label: 'Check-in' },
                { label: 'RFID', sortable: false },
                { label: 'Face', sortable: false },
              ]}
              data={a.recent}
              renderRow={r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <Td><span className="font-medium">{r.student?.name ?? `#${r.student_id}`}</span></Td>
                  <Td>{r.event?.name ?? `Event #${r.event_id}`}</Td>
                  <Td>{r.check_in_time ? new Date(r.check_in_time).toLocaleString() : '—'}</Td>
                  <Td>{r.verified_by_rfid ? <CheckCircle2 size={15} className="text-green-500" /> : <AlertCircle size={15} className="text-gray-300" />}</Td>
                  <Td>{r.verified_by_face ? <CheckCircle2 size={15} className="text-green-500" /> : <AlertCircle size={15} className="text-gray-300" />}</Td>
                </tr>
              )}
              empty="No recent check-ins."
            />
        }
      </div>

    </div>
  );
}

// ── Events ────────────────────────────────────────────────────────────────────
function EventsSection({ token }) {
  const [events, setEvents]         = useState([]);
  const [archived, setArchived]     = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [modal, setModal]           = useState(null);
  const [form, setForm]             = useState({});
  const [saving, setSaving]         = useState(false);
  const [err, setErr]               = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiFetch('/events', token),
      apiFetch('/events/archived', token),
    ]).then(([active, arch]) => {
      setEvents(active); setArchived(arch); setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const openCreate = () => { setForm({ name:'', description:'', location:'', start_time:'', end_time:'' }); setErr(''); setModal('create'); };
  const openEdit   = ev => { setForm({ ...ev, start_time: ev.start_time?.slice(0,16), end_time: ev.end_time?.slice(0,16) }); setErr(''); setModal(ev); };

  const save = async () => {
    setSaving(true); setErr('');
    try {
      if (modal === 'create') await apiFetch('/events', token, { method: 'POST', body: JSON.stringify(form) });
      else await apiFetch(`/events/${modal.id}`, token, { method: 'PUT', body: JSON.stringify(form) });
      setModal(null); load();
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  const [confirmDialog, ask] = useConfirm();

  const archive = async (id) => {
    if (!await ask({ title: 'Archive Event', message: 'This event will be hidden. You can restore it anytime.', confirmLabel: 'Archive', confirmColor: '#d97706', icon: Archive })) return;
    await apiFetch(`/events/${id}`, token, { method: 'DELETE' }); load();
  };
  const restore = async (id) => {
    if (!await ask({ title: 'Restore Event', message: 'This event will become active again.', confirmLabel: 'Restore', confirmColor: '#16a34a', icon: RotateCcw })) return;
    await apiFetch(`/events/${id}/restore`, token, { method: 'POST' }); load();
  };

  const list     = showArchived ? archived : events;
  const filtered = list.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.location?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <SectionHeader title="Events" icon={CalendarDays} onAdd={!showArchived ? openCreate : null} onRefresh={load}
        search={search} setSearch={setSearch} placeholder="Search events…"
        archivedCount={archived.length} showArchived={showArchived} onToggleArchived={() => setShowArchived(v => !v)} />

      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'name',       label: 'Name'     },
            { key: 'location',   label: 'Location' },
            { key: 'start_time', label: 'Start'    },
            { key: 'end_time',   label: 'End'      },
            { label: 'Actions',  sortable: false   },
          ]}
          data={filtered}
          renderRow={ev => (
            <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
              <Td><span className="font-medium">{ev.name}</span>{ev.description && <p className="text-xs mt-0.5 truncate max-w-[200px]" style={{ color: c.body }}>{ev.description}</p>}</Td>
              <Td>{ev.location}</Td>
              <Td>{new Date(ev.start_time).toLocaleString()}</Td>
              <Td>{new Date(ev.end_time).toLocaleString()}</Td>
              <Td><div className="flex gap-1.5">
                {!showArchived ? (
                  <>
                    <ActionBtn onClick={() => openEdit(ev)} icon={Pencil}    color="#2563eb" title="Edit" />
                    <ActionBtn onClick={() => archive(ev.id)} icon={Archive}  color="#d97706" title="Archive" />
                  </>
                ) : (
                  <ActionBtn onClick={() => restore(ev.id)} icon={RotateCcw} color="#16a34a" title="Restore" />
                )}
              </div></Td>
            </tr>
          )}
          empty={showArchived ? 'No archived events.' : 'No events found.'}
        />
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Create Event' : 'Edit Event'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <Field label="Name"><Input value={form.name || ''} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Event name" /></Field>
            <Field label="Location"><Input value={form.location || ''} onChange={e => setForm(f => ({...f, location: e.target.value}))} placeholder="Venue / location" /></Field>
            <Field label="Description"><textarea value={form.description || ''} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} placeholder="Optional description"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
              style={{ border: `1.5px solid ${c.txt}`, color: c.txt }} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start Time"><Input type="datetime-local" value={form.start_time || ''} onChange={e => setForm(f => ({...f, start_time: e.target.value}))} /></Field>
              <Field label="End Time"><Input type="datetime-local" value={form.end_time || ''} onChange={e => setForm(f => ({...f, end_time: e.target.value}))} /></Field>
            </div>
            {err && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2 rounded-lg text-sm font-medium border transition-colors"
                style={{ borderColor: c.txt, color: c.body }}>Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2 rounded-lg text-sm font-semibold text-white transition-all"
                style={{ backgroundColor: c.txt }}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </Modal>
      )}
      {confirmDialog}
    </div>
  );
}

// ── Students ──────────────────────────────────────────────────────────────────
function StudentsSection({ token }) {
  const [students, setStudents]     = useState([]);
  const [archived, setArchived]     = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [modal, setModal]           = useState(null);
  const [form, setForm]             = useState({});
  const [saving, setSaving]         = useState(false);
  const [err, setErr]               = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiFetch('/students', token),
      apiFetch('/students/archived', token),
    ]).then(([active, arch]) => {
      setStudents(active); setArchived(arch); setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const openCreate = () => { setForm({ name:'', student_number:'', email:'', rfid_tag:'' }); setErr(''); setModal('create'); };
  const openEdit   = s  => { setForm({ ...s }); setErr(''); setModal(s); };

  const save = async () => {
    setSaving(true); setErr('');
    try {
      if (modal === 'create') await apiFetch('/students', token, { method: 'POST', body: JSON.stringify(form) });
      else await apiFetch(`/students/${modal.id}`, token, { method: 'PUT', body: JSON.stringify(form) });
      setModal(null); load();
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  const [confirmDialog, ask] = useConfirm();

  const archive = async (id) => {
    if (!await ask({ title: 'Archive Student', message: 'This student will be hidden. You can restore them anytime.', confirmLabel: 'Archive', confirmColor: '#d97706', icon: Archive })) return;
    await apiFetch(`/students/${id}`, token, { method: 'DELETE' }); load();
  };
  const restore = async (id) => {
    if (!await ask({ title: 'Restore Student', message: 'This student will become active again.', confirmLabel: 'Restore', confirmColor: '#16a34a', icon: RotateCcw })) return;
    await apiFetch(`/students/${id}/restore`, token, { method: 'POST' }); load();
  };

  const list     = showArchived ? archived : students;
  const filtered = list.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_number?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Students" icon={GraduationCap} onAdd={!showArchived ? openCreate : null} onRefresh={load}
        search={search} setSearch={setSearch} placeholder="Search students…"
        archivedCount={archived.length} showArchived={showArchived} onToggleArchived={() => setShowArchived(v => !v)} />

      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'name',           label: 'Name'            },
            { key: 'student_number', label: 'Student No.'     },
            { key: 'email',          label: 'Email'           },
            { label: 'RFID (optional)', sortable: false        },
            { label: 'Actions',      sortable: false          },
          ]}
          data={filtered}
          renderRow={s => (
            <tr key={s.id} className="hover:bg-gray-50 transition-colors">
              <Td><span className="font-medium">{s.name}</span></Td>
              <Td><code className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: c.light, color: c.sub }}>{s.student_number}</code></Td>
              <Td>{s.email}</Td>
              <Td>{s.rfid_tag ? <code className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: c.light, color: c.sub }}>{s.rfid_tag}</code> : <span className="text-xs" style={{ color: c.deep }}>—</span>}</Td>
              <Td><div className="flex gap-1.5">
                {!showArchived ? (
                  <>
                    <ActionBtn onClick={() => openEdit(s)}    icon={Pencil}    color="#2563eb" title="Edit" />
                    <ActionBtn onClick={() => archive(s.id)}  icon={Archive}   color="#d97706" title="Archive" />
                  </>
                ) : (
                  <ActionBtn onClick={() => restore(s.id)} icon={RotateCcw} color="#16a34a" title="Restore" />
                )}
              </div></Td>
            </tr>
          )}
          empty={showArchived ? 'No archived students.' : 'No students found.'}
        />
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Add Student' : 'Edit Student'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <Field label="Full Name"><Input value={form.name || ''} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Juan dela Cruz" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Student Number"><Input value={form.student_number || ''} onChange={e => setForm(f => ({...f, student_number: e.target.value}))} placeholder="2023-0001" /></Field>
              <Field label="RFID Tag" hint="optional"><Input value={form.rfid_tag || ''} onChange={e => setForm(f => ({...f, rfid_tag: e.target.value}))} placeholder="Leave blank if none" /></Field>
            </div>
            <Field label="Email"><Input type="email" value={form.email || ''} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="student@school.edu" /></Field>
            {err && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2 rounded-lg text-sm font-medium border"
                style={{ borderColor: c.txt, color: c.body }}>Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2 rounded-lg text-sm font-semibold text-white"
                style={{ backgroundColor: c.txt }}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </Modal>
      )}
      {confirmDialog}
    </div>
  );
}

// ── Users ─────────────────────────────────────────────────────────────────────
const USER_ROLES = ['admin', 'coordinator', 'faculty', 'staff', 'student', 'guest'];

function UsersSection({ token, currentUser }) {
  const [users, setUsers]           = useState([]);
  const [archived, setArchived]     = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [modal, setModal]           = useState(null);   // null | user-object (edit) | 'create'
  const [form, setForm]             = useState({});
  const [saving, setSaving]         = useState(false);
  const [err, setErr]               = useState('');

  const openEdit   = u => { setForm({ name: u.name, email: u.email, role: u.role, password: '', student_number: u.student_number || '' }); setErr(''); setModal(u); };
  const openCreate = () => { setForm({ name: '', email: '', password: '', role: 'coordinator', student_number: '' }); setErr(''); setModal('create'); };

  const save = async () => {
    setSaving(true); setErr('');
    try {
      if (modal === 'create') {
        await apiFetch('/users', token, { method: 'POST', body: JSON.stringify(form) });
      } else {
        await apiFetch(`/users/${modal.id}`, token, { method: 'PUT', body: JSON.stringify(form) });
      }
      setModal(null); loadAll();
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiFetch('/users', token),
      apiFetch('/users/archived', token),
    ]).then(([active, arch]) => {
      setUsers(active); setArchived(arch); setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  useEffect(loadAll, [loadAll]);

  const [confirmDialog, ask] = useConfirm();

  const archive = async (id) => {
    if (id === currentUser.id) return alert("You can't archive your own account.");
    if (!await ask({ title: 'Archive User', message: 'This user will be deactivated. You can restore them anytime.', confirmLabel: 'Archive', confirmColor: '#d97706', icon: Archive })) return;
    await apiFetch(`/users/${id}`, token, { method: 'DELETE' }); loadAll();
  };
  const restore = async (id) => {
    if (!await ask({ title: 'Restore User', message: 'This user will regain access to the system.', confirmLabel: 'Restore', confirmColor: '#16a34a', icon: RotateCcw })) return;
    await apiFetch(`/users/${id}/restore`, token, { method: 'POST' }); loadAll();
  };

  const list     = showArchived ? archived : users;
  const filtered = list.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="System Users" icon={Users} onRefresh={loadAll} onAdd={openCreate}
        search={search} setSearch={setSearch} placeholder="Search users…"
        archivedCount={archived.length} showArchived={showArchived} onToggleArchived={() => setShowArchived(v => !v)} />

      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'name',       label: 'Name'   },
            { key: 'email',      label: 'Email'  },
            { key: 'role',       label: 'Role'   },
            { key: 'created_at', label: 'Joined' },
            { label: 'Actions',  sortable: false },
          ]}
          data={filtered}
          renderRow={u => (
            <tr key={u.id} className="hover:bg-gray-50 transition-colors">
              <Td>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: c.sub }}>{u.name[0]?.toUpperCase()}</div>
                  <span className="font-medium">{u.name}</span>
                  {u.id === currentUser.id && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: c.light, color: c.sub }}>You</span>}
                </div>
              </Td>
              <Td>{u.email}</Td>
              <Td><RoleBadge role={u.role} /></Td>
              <Td>{new Date(u.created_at).toLocaleDateString()}</Td>
              <Td><div className="flex gap-1.5">
                {!showArchived ? (
                  <>
                    <ActionBtn onClick={() => openEdit(u)}    icon={Pencil}    color="#2563eb" title="Edit" />
                    <ActionBtn onClick={() => archive(u.id)}  icon={Archive}   color="#d97706" title="Archive" />
                  </>
                ) : (
                  <ActionBtn onClick={() => restore(u.id)} icon={RotateCcw} color="#16a34a" title="Restore" />
                )}
              </div></Td>
            </tr>
          )}
          empty={showArchived ? 'No archived users.' : 'No users found.'}
        />
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Create New User' : 'Edit User'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <Field label="Name"><Input value={form.name || ''} onChange={e => setForm(f => ({...f, name: e.target.value}))} /></Field>
            <Field label="Email"><Input type="email" value={form.email || ''} onChange={e => setForm(f => ({...f, email: e.target.value}))} /></Field>
            <Field label="Role">
              <Select value={form.role || ''} onChange={e => setForm(f => ({...f, role: e.target.value}))}>
                {USER_ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </Select>
            </Field>
            {form.role === 'student' && (
              <Field label="Student ID (optional)"><Input value={form.student_number || ''} onChange={e => setForm(f => ({...f, student_number: e.target.value}))} placeholder="e.g. 2021-00123" /></Field>
            )}
            <Field label={modal === 'create' ? 'Password' : 'New Password (leave blank to keep)'}>
              <Input type="password" value={form.password || ''} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="••••••••" />
            </Field>
            {err && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2 rounded-lg text-sm font-medium border"
                style={{ borderColor: c.txt, color: c.body }}>Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-2 rounded-lg text-sm font-semibold text-white"
                style={{ backgroundColor: c.txt }}>{saving ? 'Saving…' : modal === 'create' ? 'Create' : 'Save'}</button>
            </div>
          </div>
        </Modal>
      )}
      {confirmDialog}
    </div>
  );
}

// ── Attendance ────────────────────────────────────────────────────────────────
function AttendanceSection({ token }) {
  const [records, setRecords]       = useState([]);
  const [archived, setArchived]     = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiFetch('/attendances', token),
      apiFetch('/attendances/archived', token),
    ]).then(([active, arch]) => {
      setRecords(active); setArchived(arch); setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  const [confirmDialog, ask] = useConfirm();

  const archive = async (id) => {
    if (!await ask({ title: 'Archive Record', message: 'This attendance record will be hidden. You can restore it anytime.', confirmLabel: 'Archive', confirmColor: '#d97706', icon: Archive })) return;
    await apiFetch(`/attendances/${id}`, token, { method: 'DELETE' }); load();
  };
  const restore = async (id) => {
    if (!await ask({ title: 'Restore Record', message: 'This attendance record will become active again.', confirmLabel: 'Restore', confirmColor: '#16a34a', icon: RotateCcw })) return;
    await apiFetch(`/attendances/${id}/restore`, token, { method: 'POST' }); load();
  };

  const list     = showArchived ? archived : records;
  const filtered = list.filter(r =>
    r.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.event?.name?.toLowerCase().includes(search.toLowerCase()) ||
    String(r.student_id).includes(search) ||
    String(r.event_id).includes(search)
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Attendance Logs" icon={ClipboardList} onRefresh={load}
        search={search} setSearch={setSearch} placeholder="Search by student / event…"
        archivedCount={archived.length} showArchived={showArchived} onToggleArchived={() => setShowArchived(v => !v)} />

      {loading ? <Loader /> : (
        <DataTable
          columns={[
            { key: 'student.name',   label: 'Student'   },
            { key: 'event.name',     label: 'Event'     },
            { key: 'check_in_time',  label: 'Check In'  },
            { key: 'check_out_time', label: 'Check Out' },
            { label: 'RFID',    sortable: false },
            { label: 'Face',    sortable: false },
            { label: 'Actions', sortable: false },
          ]}
          data={filtered}
          renderRow={r => (
            <tr key={r.id} className="hover:bg-gray-50 transition-colors">
              <Td>
                <span className="font-medium">{r.student?.name ?? `#${r.student_id}`}</span>
                {r.student?.student_number && <p className="text-xs" style={{ color: c.body }}>{r.student.student_number}</p>}
              </Td>
              <Td>{r.event?.name ?? `Event #${r.event_id}`}</Td>
              <Td>{r.check_in_time  ? new Date(r.check_in_time).toLocaleString()  : <span className="text-gray-400">—</span>}</Td>
              <Td>{r.check_out_time ? new Date(r.check_out_time).toLocaleString() : <span className="text-gray-400">—</span>}</Td>
              <Td>{r.verified_by_rfid ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-gray-300" />}</Td>
              <Td>{r.verified_by_face ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertCircle size={16} className="text-gray-300" />}</Td>
              <Td>{!showArchived
                ? <ActionBtn onClick={() => archive(r.id)} icon={Archive}   color="#d97706" title="Archive" />
                : <ActionBtn onClick={() => restore(r.id)} icon={RotateCcw} color="#16a34a" title="Restore" />
              }</Td>
            </tr>
          )}
          empty={showArchived ? 'No archived records.' : 'No attendance records.'}
        />
      )}
      {confirmDialog}
    </div>
  );
}

// ── Section Header ──────────────────────────────────────────────────────────
function SectionHeader({ title, icon: Icon, onAdd, onRefresh, search, setSearch, placeholder, archivedCount, showArchived, onToggleArchived }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex items-center gap-2 flex-1">
        <Icon size={20} style={{ color: c.deep }} />
        <h2 className="text-lg font-bold" style={{ color: c.txt }}>{title}</h2>
        {showArchived && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#fff7ed', color: '#d97706', border: '1px solid #fed7aa' }}>Archived</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: c.deep }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={placeholder}
            className="pl-8 pr-3 py-2 rounded-lg text-sm outline-none w-48"
            style={{ border: `1.5px solid ${c.mid}`, color: c.txt }} />
        </div>
        {onToggleArchived && (
          <button onClick={onToggleArchived} title={showArchived ? 'Show active' : 'View archived'}
            className="relative p-2 rounded-lg hover:bg-orange-50 transition-colors"
            style={{ color: showArchived ? '#d97706' : c.deep, border: showArchived ? '1.5px solid #fed7aa' : '1.5px solid transparent' }}>
            <Archive size={15} />
            {!showArchived && archivedCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center" style={{ fontSize: 9, backgroundColor: '#d97706' }}>{archivedCount}</span>
            )}
          </button>
        )}
        <button onClick={onRefresh} title="Refresh" className="p-2 rounded-lg hover:bg-gray-100 transition-colors" style={{ color: c.deep }}>
          <RefreshCw size={15} />
        </button>
        {onAdd && (
          <button onClick={onAdd} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-white transition-all"
            style={{ backgroundColor: c.txt }}>
            <Plus size={15} /> Add
          </button>
        )}
      </div>
    </div>
  );
}

// ── Loader ────────────────────────────────────────────────────────────────────
function Loader() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: c.txt, borderTopColor: 'transparent' }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
const NAV = [
  { id: 'overview',          label: 'Overview',           icon: LayoutDashboard },
  { id: 'events',            label: 'Events',             icon: CalendarDays    },
  { id: 'students',          label: 'Students',           icon: GraduationCap   },
  { id: 'users',             label: 'Users',              icon: Users           },
  { id: 'attendance',        label: 'Attendance',         icon: ClipboardList   },
  { id: 'face-enrollment',   label: 'Face Enrollment',    icon: Scan            },
  { id: 'face-recognition',  label: 'Face Recognition',   icon: Camera          },
];

export default function AdminDashboard({ user, token, onLogout }) {
  const [active, setActive] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmDialog, ask] = useConfirm();

  const renderSection = () => {
    switch (active) {
      case 'overview':          return <Overview token={token} />;
      case 'events':            return <EventsSection token={token} />;
      case 'students':          return <StudentsSection token={token} />;
      case 'users':             return <UsersSection token={token} currentUser={user} />;
      case 'attendance':        return <AttendanceSection token={token} />;
      case 'face-enrollment':   return <FaceEnrollment token={token} />;
      case 'face-recognition':  return <FaceRecognition token={token} />;
      default:                  return null;
    }
  };

  const currentNav = NAV.find(n => n.id === active);

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: c.bg }}>

      {/* ── Sidebar ── */}
      <>
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <aside className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 lg:z-auto
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          style={{ width: 240, backgroundColor: '#FFFFFF', borderRight: `1px solid ${c.txt}` }}>

          {/* Logo */}
          <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: c.txt }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.txt }}>
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight" style={{ color: c.txt }}>U-EventTrack</p>
              <p className="text-xs" style={{ color: c.deep }}>Admin Panel</p>
            </div>
          </div>

          {/* Nav items + user card share the flex-1 region */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
              {NAV.map(({ id, label, icon: Icon }, idx) => {
                const isActive = active === id;
                // Separator before face features
                const showSeparator = idx === 5;
                return (
                  <div key={id}>
                    {showSeparator && (
                      <div className="pt-3 pb-2 px-3">
                        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: c.deep }}>
                          Face Recognition
                        </p>
                      </div>
                    )}
                    <button onClick={() => { setActive(id); setSidebarOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                      style={{
                        backgroundColor: isActive ? 'rgba(11,61,46,0.10)' : 'transparent',
                        color:           isActive ? c.txt                  : c.body,
                        fontWeight:      isActive ? 700                    : 500,
                      }}>
                      <Icon size={17} style={{ color: isActive ? c.txt : '#9ca3af' }} />
                      {label}
                      {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.txt }} />}
                    </button>
                  </div>
                );
              })}
            </nav>

            {/* User card — sits right below nav */}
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

          {/* Logout — pinned to very bottom */}
          <div className="px-4 pb-5 pt-3 border-t" style={{ borderColor: c.txt }}>
            <button onClick={async () => { if (await ask({ title: 'Log Out', message: 'You will be signed out of U-EventTrack.', confirmLabel: 'Log Out', confirmColor: '#dc2626', icon: LogOut })) onLogout(); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ backgroundColor: '#dc2626', color: '#fff' }}>
              <LogOut size={15} /> Log Out
            </button>
          </div>
        </aside>
      </>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="flex items-center gap-4 px-6 py-4 border-b sticky top-0 z-20"
          style={{ borderColor: 'rgba(255,255,255,0.12)', backgroundColor: '#0B3D2E' }}>
          <button className="lg:hidden p-1.5 rounded-lg hover:bg-white/10" onClick={() => setSidebarOpen(true)} style={{ color: 'rgba(255,255,255,0.70)' }}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            {currentNav && <currentNav.icon size={18} style={{ color: '#FFFFFF' }} />}
            <h1 className="text-base font-bold" style={{ color: '#FFFFFF' }}>{currentNav?.label}</h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <RoleBadge role={user.role} />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {renderSection()}
        </main>
      </div>
      {confirmDialog}
      <FaceBubble token={token} showEnroll={true} />
    </div>
  );
}
