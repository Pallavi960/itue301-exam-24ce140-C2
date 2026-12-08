import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Main navigation">
        <Link className="brand" to="/">
          <span className="brand-mark">+</span>
          <span>MediSlot</span>
        </Link>
        {user && (
          <div className="nav-links">
            {role === 'doctor' ? (
              <Link to="/doctor">Doctor Panel</Link>
            ) : (
              <>
                <Link to="/book">Book Appointment</Link>
                <Link to="/my-appointments">My Appointments</Link>
              </>
            )}
            <button className="nav-action" type="button" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </nav>
    </header>
  )
}

export default NavBar
