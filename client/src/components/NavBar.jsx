import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { user, logout } = useAuth()

  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Main navigation">
        <Link className="brand" to="/">
          <span className="brand-mark">＋</span>
          <span>MediSlot</span>
        </Link>
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/book">Book Appointment</NavLink>
          <NavLink to="/appointments">My Appointments</NavLink>
          {user ? (
            <button className="nav-action" type="button" onClick={logout}>Log out</button>
          ) : (
            <NavLink className="nav-login" to="/login">Log in</NavLink>
          )}
        </div>
      </nav>
    </header>
  )
}

export default NavBar
