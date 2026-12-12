import { useAuth } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container-fluid">
        <NavLink to="/"
          className="navbar-brand fw-bold"
        >TrackHire</NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink to="/dashboard"
                className="nav-link"
                aria-current="page"
              >
                Dashboard
              </NavLink>
            </li>
          </ul>

          {user ? (
            <ul className="navbar-nav">
              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#" onClick={handleLogout}
                >
                  Logout
                </a>
              </li>
            </ul>
          ) : (
            <>
              <li className="nav-item">
                <NavLink to="/login"
                  className="nav-link"
                >
                  Login
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/register"
                  className="nav-link"
                >
                  Register
                </NavLink>
              </li>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;