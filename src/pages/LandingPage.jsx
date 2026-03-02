import { Users, CalendarDays, BarChart3, Shield, GraduationCap, UserCheck, Eye, Scan, MapPin, ClipboardList, Feather, Wifi, CheckCircle2, Activity, Lock, BookOpen, Award, School, FileText, TrendingUp } from 'lucide-react';

export default function LandingPage({ onLogin, onRegister }) {
  /* ── Palette tokens ── */
  const c = {
    txt:   '#0B3D2E', // Forest Green   – headings, primary buttons
    sub:   '#0B3D2E', // Forest Green   – labels, secondary accents
    body:  '#2B2B2B', // Dark Gray      – body / description text
    deep:  '#0B3D2E', // Forest Green  – icon fills
    mid:   '#0B3D2E', // Forest Green  – borders, dividers
    soft:  '#F9F6EE', // Warm White     – card / section backgrounds
    light: '#F9F6EE', // Warm White     – subtle tinted BG
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg border-b" style={{ backgroundColor: 'rgba(255,255,255,0.93)', borderColor: c.sub }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img src="/usg-logo.png" alt="USG" className="w-9 h-9 rounded-full" />
            <span className="text-xl font-bold tracking-tight" style={{ color: c.txt }}>U-EventTrack</span>
          </div>
          <div className="flex gap-3">
            <button onClick={onLogin} className="text-sm font-medium transition-colors px-4 py-2" style={{ color: c.body }}
              onMouseEnter={e => e.currentTarget.style.color = c.txt}
              onMouseLeave={e => e.currentTarget.style.color = c.body}>
              Log in
            </button>
            <button onClick={onRegister} className="text-sm font-semibold px-5 py-2 rounded-lg text-white transition-all"
              style={{ backgroundColor: c.txt }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = c.sub}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = c.txt}>
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative h-screen flex items-center justify-center" style={{
        background: 'linear-gradient(135deg, #051f17 0%, #0B3D2E 30%, #1a6647 60%, #2d8f63 85%, #3aaa77 100%)'
      }}>
        {/* Overlay to soften and unify */}
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.18)' }} />
        {/* Subtle accent blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -left-20 w-[55vw] h-[55vw] rounded-full blur-3xl animate-pulse" style={{ backgroundColor: 'rgba(255,255,255,0.05)', animationDuration: '7s' }} />
          <div className="absolute -bottom-20 -right-20 w-[50vw] h-[50vw] rounded-full blur-3xl animate-pulse" style={{ backgroundColor: 'rgba(255,255,255,0.04)', animationDuration: '9s', animationDelay: '3s' }} />
        </div>
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <img src="/usg-logo.png" alt="" className="w-[480px] h-[480px] object-contain" style={{ opacity: 0.07, filter: 'brightness(10)' }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold mb-8"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.50)', color: '#FFFFFF' }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#0B3D2E' }} />
            University Student Government · Mindoro State University – Bongabong Campus
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight" style={{ color: '#FFFFFF' }}>
            U-EventTrack<br />
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(to right, #4db88a, #FFFFFF)' }}>
              Digital Attendance System
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>
            A Digital System for Real-Time Student Attendance Tracking for USG Events — replacing stamping and manual sheets
            with RFID, facial recognition, and location verification to eliminate proxy attendance, reduce human error, and save valuable time.
          </p>

          {/* Feature pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {[
              { icon: Scan, label: 'RFID Scanning' },
              { icon: Eye, label: 'Face Recognition' },
              { icon: MapPin, label: 'Location Verify' },
              { icon: BarChart3, label: 'Live Analytics' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.45)', color: '#FFFFFF' }}>
                <Icon size={13} />
                {label}
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={onRegister}
              className="w-full sm:w-auto font-semibold text-base px-8 py-3.5 rounded-xl transition-all hover:-translate-y-0.5"
              style={{ backgroundColor: '#0B3D2E', color: '#FFFFFF', boxShadow: '0 10px 30px -8px rgba(0,0,0,0.35)' }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#0f5040'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#0B3D2E'; }}>
              Get Started
            </button>
            <button onClick={onLogin}
              className="w-full sm:w-auto font-semibold text-base px-8 py-3.5 rounded-xl transition-all hover:-translate-y-0.5"
              style={{ backgroundColor: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.60)', color: '#FFFFFF' }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.22)'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)'; }}>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative py-24" style={{ backgroundColor: c.light }}>
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>Simple. Paperless. Reliable.</h2>
          <p className="text-center mb-16 max-w-xl mx-auto" style={{ color: c.body }}>From student enrollment to post-event reporting — U-EventTrack digitizes every step of USG event attendance management.</p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Users, title: 'Register & Enroll', desc: 'Enroll students before events — upload information, assign RFID tags, and capture facial data. Only registered, enrolled students are tracked.', accent: c.txt, iconBg: c.soft },
              { icon: CalendarDays, title: 'Set Up Events', desc: 'USG officers create events with date, venue, and geo-fence zone. The platform activates RFID readers and cameras automatically at event time.', accent: c.sub, iconBg: c.mid },
              { icon: BarChart3, title: 'Track & Report', desc: 'Real-time dashboards show live attendance. After the event, generate comprehensive logs and participation reports for organizers and program officers.', accent: c.txt, iconBg: c.soft },
            ].map(card => (
              <div key={card.title} className="rounded-2xl p-8 bg-white transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ border: `2px solid ${c.sub}` }}>
                <div className="w-12 h-12 flex items-center justify-center rounded-xl mb-5"
                  style={{ backgroundColor: card.iconBg }}>
                  <card.icon size={24} style={{ color: card.accent }} />
                </div>
                <h3 className="text-xl font-bold mb-2" style={{ color: c.txt }}>{card.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: c.body }}>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OBJECTIVES ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>Research Objectives</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>What U-EventTrack aims to achieve</h2>
          <p className="text-center mb-16 max-w-2xl mx-auto" style={{ color: c.body }}>
            Generally, U-EventTrack aims for the real-time recording of student attendance at the University Student Government (USG) activities.
            Specifically, it aims to:
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { num: '01', icon: ClipboardList, title: 'Manage Records', body: 'Create a system that effectively manages attendance records, event schedules, and student information in one centralized platform.' },
              { num: '02', icon: UserCheck,     title: 'Streamline Check-In', body: 'Provide one place for students to sign up or check into events efficiently and effectively, eliminating redundant manual steps.' },
              { num: '03', icon: Activity,      title: 'Evaluate Performance', body: 'Analyze user feedback and system performance during events to determine how user-friendly, dependable, and effective the system is.' },
              { num: '04', icon: BarChart3,     title: 'Track & Report', body: 'Give organizers a way to track attendance, analyze attendance trends, and produce comprehensive reports for institutional use.' },
              { num: '05', icon: Scan,          title: 'Integrate Technologies', body: 'Integrate an electronic system using RFID, emerging technologies, facial recognition, and location tracking for accurate, tamper-proof verification.' },
            ].map(card => (
              <div key={card.num} className="rounded-2xl p-7 transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ backgroundColor: '#ffffff', border: `2px solid ${c.sub}` }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-extrabold leading-none" style={{ color: c.mid }}>{ card.num }</span>
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl" style={{ backgroundColor: c.soft }}>
                    <card.icon size={20} style={{ color: c.txt }} />
                  </div>
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: c.txt }}>{card.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: c.body }}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROLES ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>Role-Based Access</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>Built for every user</h2>
          <p className="text-center mb-16 max-w-xl mx-auto" style={{ color: c.body }}>Each role gets a focused workspace — USG officers manage events, program officers track attendance, and students view their own participation history.</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield,        title: 'Admin',                      desc: 'Full system control — manage users, configure RFID readers and cameras, oversee all events and access every report.',  bg: c.txt,  iconColor: 'white' },
              { icon: ClipboardList, title: 'USG / Program Officer',       desc: 'Create and manage USG events, monitor live attendance, analyze participation trends, and generate post-event reports.',  bg: c.sub,  iconColor: 'white' },
              { icon: GraduationCap, title: 'Student',                     desc: 'Check in to events via RFID and facial verification, then view your complete personal attendance and participation history.', bg: c.deep, iconColor: 'white' },
              { icon: UserCheck,     title: 'Guest / Viewer',              desc: 'Browse upcoming USG event schedules and public information without system access.',                                        bg: c.soft, iconColor: c.txt  },
            ].map(role => (
              <div key={role.title} className="rounded-2xl p-6 transition-all hover:shadow-md hover:-translate-y-0.5"
                style={{ backgroundColor: role.bg, border: `1.5px solid ${role.bg === c.soft ? c.txt : 'transparent'}` }}>
                <role.icon size={28} style={{ color: role.iconColor, marginBottom: 12 }} />
                <h3 className="text-lg font-bold mb-2" style={{ color: role.iconColor }}>{role.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: role.iconColor === 'white' ? 'rgba(255,255,255,0.75)' : c.body }}>{role.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MEET THE SYSTEM ── */}
      <section className="py-24" style={{ backgroundColor: c.light }}>
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>Meet the System</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>Four technologies. One platform.</h2>
          <p className="text-center mb-16 max-w-2xl mx-auto" style={{ color: c.body }}>
            U-EventTrack integrates RFID, facial recognition, geo-location tracking, and a live analytics engine —
            replacing manual stamping with an accurate, digital, and tamper-proof system aligned with the study's conceptual framework.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* RFID */}
            <div className="rounded-2xl p-8 bg-white flex gap-6 items-start transition-all hover:shadow-lg hover:-translate-y-1" style={{ border: `2px solid ${c.sub}` }}>
              <div className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                <Wifi size={28} style={{ color: c.txt }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-bold" style={{ color: c.txt }}>RFID Card Scanning</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: c.light, color: c.sub }}>Primary</span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: c.body }}>
                  Each student taps their registered RFID card at the entrance. The system instantly logs their time-in and time-out — eliminating the stamping and paper sheets the USG currently relies on.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Sub-second response', 'Tamper-proof logs', 'Offline capable'].map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: c.light, color: c.sub }}>
                      <CheckCircle2 size={11} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Face Recognition */}
            <div className="rounded-2xl p-8 bg-white flex gap-6 items-start transition-all hover:shadow-lg hover:-translate-y-1" style={{ border: `2px solid ${c.sub}` }}>
              <div className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                <Eye size={28} style={{ color: c.txt }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-bold" style={{ color: c.txt }}>Facial Recognition</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: c.light, color: c.sub }}>Anti-proxy</span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: c.body }}>
                  A live camera cross-checks the cardholder's face against stored biometrics. Students who took advantage of manual sign-in loopholes can no longer mark attendance for others.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Liveness detection', 'Instant match', 'Privacy-first'].map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: c.light, color: c.sub }}>
                      <CheckCircle2 size={11} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Location Verification */}
            <div className="rounded-2xl p-8 bg-white flex gap-6 items-start transition-all hover:shadow-lg hover:-translate-y-1" style={{ border: `2px solid ${c.sub}` }}>
              <div className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                <MapPin size={28} style={{ color: c.txt }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-bold" style={{ color: c.txt }}>Location Verification</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: c.light, color: c.sub }}>Geo-fence</span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: c.body }}>
                  The system confirms attendance is within the campus venue only. Remote or off-site check-ins are automatically rejected — ensuring participation is genuine and on-location.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Campus-bound', 'Auto-reject remote', 'Zone configurable'].map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: c.light, color: c.sub }}>
                      <CheckCircle2 size={11} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Analytics */}
            <div className="rounded-2xl p-8 bg-white flex gap-6 items-start transition-all hover:shadow-lg hover:-translate-y-1" style={{ border: `2px solid ${c.sub}` }}>
              <div className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                <Activity size={28} style={{ color: c.txt }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-bold" style={{ color: c.txt }}>Live Analytics Dashboard</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: c.light, color: c.sub }}>Real-time</span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: c.body }}>
                  Track live attendance counts and participation rates as the event runs. Afterward, export comprehensive summary reports for organizers, program officers, and institutional documentation.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Live counts', 'Export PDF / CSV', 'Historical trends'].map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: c.light, color: c.sub }}>
                      <CheckCircle2 size={11} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Conceptual Framework strip */}
          <div className="mt-12 rounded-2xl px-8 py-6" style={{ backgroundColor: c.soft, border: `1.5px solid ${c.sub}` }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-5 text-center" style={{ color: c.sub }}>Conceptual Framework</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              {[
              { label: 'INPUT',   items: ['RFID Technology', 'Facial Recognition', 'Location Tracking', 'Student Information'] },
                { label: 'PROCESS', items: ['Data Validation', 'Database Storage', 'Verification', 'Analytic Engine'] },
                { label: 'OUTPUT',  items: ['Real-Time Dashboard', 'Attendance Reports', 'Event Management'] },
              ].map(col => (
                <div key={col.label} className="rounded-xl p-4 bg-white" style={{ border: `1.5px solid ${c.sub}` }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: c.txt }}>{col.label}</p>
                  {col.items.map(item => (
                    <p key={item} className="text-xs py-0.5" style={{ color: c.body }}>{item}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Security note */}
          <div className="mt-6 rounded-2xl px-8 py-5 flex items-center gap-4" style={{ backgroundColor: 'white', border: `1.5px solid ${c.sub}` }}>
            <Lock size={22} style={{ color: c.txt, flexShrink: 0 }} />
            <p className="text-sm" style={{ color: c.body }}>
              <span className="font-semibold" style={{ color: c.txt }}>Privacy & compliance first.</span>{' '}
              All student data is handled in compliance with institutional policies. Access is role-controlled, audit-logged, and limited strictly to attendance tracking — not broader academic surveillance.
            </p>
          </div>
        </div>
      </section>

      {/* ── SIGNIFICANCE ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>Significance of the Study</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>Who benefits from U-EventTrack?</h2>
          <p className="text-center mb-16 max-w-xl mx-auto" style={{ color: c.body }}>
            By improving how attendance is organized and managed, the system creates meaningful gains
            for everyone involved in USG events at Mindoro State University – Bongabong Campus.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Award,
                title: 'USG Officers',
                body: 'Gain a reliable, real-time view of student participation across all events. Spend less time on paperwork and more time on organizing meaningful campus activities.',
              },
              {
                icon: School,
                title: 'Program Officers & Faculty',
                body: 'Access accurate attendance data for the events they oversee. Attendance trends and exportable reports make post-event evaluation and documentation straightforward.',
              },
              {
                icon: GraduationCap,
                title: 'Students',
                body: "Experience a faster, fairer check-in process. No more proxy abuses that undermine genuine participation — every student's presence is verified and credited properly.",
              },
              {
                icon: Shield,
                title: 'School Administration',
                body: 'Benefit from a centralized, auditable record of student participation in extracurricular events, supporting institutional reporting and accreditation needs.',
              },
              {
                icon: TrendingUp,
                title: 'Future Researchers',
                body: 'This study serves as a reference for developing similar RFID, facial recognition, and location-integrated attendance systems in other campuses and institutions.',
              },
              {
                icon: BookOpen,
                title: 'The Institution',
                body: 'Modernizing event management contributes to a more efficient, engaged campus community and aligns Mindoro State University with advancing digital education practices.',
              },
            ].map(card => (
              <div key={card.title} className="rounded-2xl p-7 transition-all hover:shadow-lg hover:-translate-y-1"
                style={{ backgroundColor: '#ffffff', border: `2px solid ${c.sub}` }}>
                <div className="w-11 h-11 flex items-center justify-center rounded-xl mb-4" style={{ backgroundColor: c.light }}>
                  <card.icon size={22} style={{ color: c.txt }} />
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: c.txt }}>{card.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: c.body }}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SCOPE & LIMITATIONS ── */}
      <section className="py-24" style={{ backgroundColor: c.light }}>
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest mb-3" style={{ color: c.deep }}>Scope & Limitations</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4" style={{ color: c.txt }}>What the system covers — and where it stops</h2>
          <p className="text-center mb-16 max-w-2xl mx-auto" style={{ color: c.body }}>
            The study is bounded by technical, operational, and ethical factors that define its reach and acknowledge its constraints.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* SCOPE */}
            <div className="rounded-2xl p-8 bg-white" style={{ border: `2px solid ${c.sub}` }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                  <CheckCircle2 size={20} style={{ color: c.txt }} />
                </div>
                <h3 className="text-xl font-bold" style={{ color: c.txt }}>Scope</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'Development and application of a real-time attendance tracking system for USG events.',
                  'RFID technology, facial recognition, location tracking, and other emerging technologies.',
                  'Registration of enrolled students prior to events and attendance capture upon entry.',
                  'Real-time identity verification via RFID and facial recognition to minimize proxy attendance.',
                  'Deployment of RFID readers, cameras, and location-enabled devices within designated venues.',
                  'Centralized software platform for data processing, monitoring, and reporting.',
                  'Real-time dashboards, automated attendance logs, and summary reports for authorized officers.',
                  'Basic data security measures, user access control, and institutional policy compliance.',
                ].map(item => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed" style={{ color: c.body }}>
                    <CheckCircle2 size={15} className="shrink-0 mt-0.5" style={{ color: c.deep }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* LIMITATIONS */}
            <div className="rounded-2xl p-8 bg-white" style={{ border: `2px solid ${c.sub}` }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.soft }}>
                  <FileText size={20} style={{ color: c.txt }} />
                </div>
                <h3 className="text-xl font-bold" style={{ color: c.txt }}>Limitations</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'System effectiveness depends on hardware reliability — RFID readers, cameras, and devices may experience malfunctions or signal interference.',
                  'Facial recognition accuracy can be affected by lighting, camera quality, crowd density, facial obstructions, and changes in student appearance.',
                  'Location tracking is limited by GPS accuracy, indoor positioning constraints, device permissions, and internet connectivity.',
                  'The system is limited to officially registered USG events and enrolled students who consent to data collection.',
                  'Students without RFID tags or compatible devices are excluded from the system.',
                  'The study does not address long-term scalability, cross-platform integration, or advanced analytics beyond attendance monitoring.',
                  'Privacy and data protection laws may restrict continuous tracking and data retention practices.',
                ].map(item => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed" style={{ color: c.body }}>
                    <span className="shrink-0 mt-1 w-2 h-2 rounded-full" style={{ backgroundColor: c.sub }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 relative" style={{ backgroundColor: c.soft }}>
        <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:block">
          <img src="/usg-logo.png" alt="" className="w-48 h-48 object-contain" style={{ opacity: 0.08 }} />
        </div>
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ color: c.txt }}>Ready to replace the stamp sheets?</h2>
          <p className="mb-2" style={{ color: c.body }}>U-EventTrack gives the University Student Government of Mindoro State University – Bongabong Campus</p>
          <p className="mb-8 font-medium" style={{ color: c.sub }}>an efficient, reliable, and user-friendly attendance environment for every USG event.</p>
          <button onClick={onRegister}
            className="font-semibold px-10 py-4 rounded-xl text-lg text-white transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: c.txt, boxShadow: `0 10px 30px -8px rgba(11,61,46,0.35)` }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#0f5040'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = c.txt; }}>
            Get Started
          </button>
        </div>
      </section>

      {/* ── FEATHER EFFECT (bottom) ── */}
      <div className="relative py-16 overflow-hidden" style={{ backgroundColor: c.light }}>
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <Feather
              key={`f-${i}`}
              size={28 + (i % 4) * 10}
              className="absolute animate-pulse"
              style={{
                color: [c.txt, c.sub, c.deep, c.mid][i % 4],
                opacity: 0.10 + (i % 3) * 0.05,
                left: `${6 + i * 8}%`,
                bottom: `${10 + (i % 3) * 20}%`,
                transform: `rotate(${-30 + (i * 25) % 60}deg)`,
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${3 + (i % 3)}s`,
              }}
            />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none" style={{ background: `linear-gradient(to bottom, transparent, ${c.light})` }} />
      </div>

      {/* ── FOOTER ── */}
      <footer className="py-8" style={{ backgroundColor: c.txt }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/usg-logo.png" alt="USG" className="w-6 h-6 rounded-full" style={{ opacity: 0.7 }} />
            <p className="text-xs" style={{ color: c.soft }}>&copy; {new Date().getFullYear()} Mindoro State University – Bongabong Campus</p>
          </div>
          <p className="text-xs" style={{ color: c.mid }}>University Student Government</p>
        </div>
      </footer>
    </div>
  );
}
