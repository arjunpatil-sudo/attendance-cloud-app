import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ title, children }) {
  const { profile, logout } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/students', label: 'Add Student' },
    { to: '/admin/subjects', label: 'Add Subject' },
    { to: '/admin/attendance', label: 'Mark Attendance' },
    { to: '/admin/reports', label: 'Reports' },
  ];

  const studentLinks = [{ to: '/student', label: 'My Attendance' }];
  const links = profile?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div>
            <h2>Attendance Cloud</h2>
            <p className="muted sidebar-muted">Cloud Computing Lab Mini Project</p>
          </div>

          <nav className="nav-links">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={location.pathname === link.to ? 'nav-link active' : 'nav-link'}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="user-box">
          <p><strong>{profile?.name}</strong></p>
          <p className="muted sidebar-muted">Role: {profile?.role}</p>
          <p className="muted sidebar-muted">Class: {profile?.className || 'N/A'}</p>
          <button className="secondary-btn full-width" onClick={logout}>Logout</button>
        </div>
      </aside>

      <main className="content-area">
        <div className="page-header">
          <div>
            <h1>{title}</h1>
            <p className="muted">Manage attendance through cloud-based services.</p>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
