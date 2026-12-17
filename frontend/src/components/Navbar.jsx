import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const home = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/';

  const openDashboard = () => {
    if (location.pathname === home) {
      window.location.reload();
      return;
    }
    navigate(home);
  };

  const toggleProfile = () => {
    if (location.pathname === '/profile') {
      navigate(home);
      return;
    }
    navigate('/profile');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={home} className="brand">
          Queue<span>Less</span>
        </Link>
        <nav className="nav-links">
          {user ? (
            <>
              <button type="button" className="nav-dashboard" onClick={openDashboard}>
                Dashboard
              </button>
              <button
                type="button"
                className="nav-profile"
                onClick={toggleProfile}
                aria-label={`Open profile for ${user.name}`}
              >
                {user.name}
              </button>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
