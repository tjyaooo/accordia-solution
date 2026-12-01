import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };
  return (
    <>
      <nav>
        <Link to="/tasks" className="brand">
          Task Manager
        </Link>
        <div className="nav-actions">
          <span>{user?.name}</span>
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          <button className="link-button" onClick={() => void handleLogout()}>
            Logout
          </button>
        </div>
      </nav>
      <main className="shell">
        <Outlet />
      </main>
    </>
  );
}
