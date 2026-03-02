
import { useState } from 'react';
import LoginModal    from './pages/Login';
import RegisterModal from './pages/Register';
import LandingPage   from './pages/LandingPage';
import AdminDashboard       from './pages/admin/AdminDashboard';
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import FacultyDashboard     from './pages/faculty/FacultyDashboard';
import StudentDashboard     from './pages/student/StudentDashboard';

export default function App() {
  const [authData, setAuthData] = useState(null); // { user, token }
  const [modal, setModal] = useState(null); // null | 'login' | 'register'

  const handleLogin    = (data) => { setAuthData(data); setModal(null); };
  const handleRegister = (data) => { setAuthData(data); setModal(null); };
  const handleLogout   = () => setAuthData(null);

  // Role-based dashboard routing
  if (authData) {
    const user  = authData.user  ?? authData;
    const token = authData.token ?? '';

    if (user.role === 'admin')       return <AdminDashboard       user={user} token={token} onLogout={handleLogout} />;
    if (user.role === 'coordinator') return <CoordinatorDashboard user={user} token={token} onLogout={handleLogout} />;
    if (user.role === 'faculty')     return <FacultyDashboard     user={user} token={token} onLogout={handleLogout} />;
    if (user.role === 'student')     return <StudentDashboard     user={user} token={token} onLogout={handleLogout} />;

    // Fallback for unknown roles
    return (
      <div style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
        <h2>Welcome, {user.name} ({user.role})</h2>
        <p style={{ color: '#888', marginTop: 8 }}>No dashboard is configured for your role.</p>
        <button onClick={handleLogout} style={{ marginTop: 16, padding: '8px 18px', borderRadius: 8, background: '#0B3D2E', color: '#fff', border: 'none', cursor: 'pointer' }}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <>
      <LandingPage
        onLogin={() => setModal('login')}
        onRegister={() => setModal('register')}
      />

      {modal === 'login' && (
        <LoginModal
          onLogin={handleLogin}
          onClose={() => setModal(null)}
          onSwitchToRegister={() => setModal('register')}
        />
      )}

      {modal === 'register' && (
        <RegisterModal
          onRegister={handleRegister}
          onClose={() => setModal(null)}
          onSwitchToLogin={() => setModal('login')}
        />
      )}
    </>
  );
}
