import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const requestedSection = new URLSearchParams(location.search).get('section')
  const doctorSection = ['dashboard', 'appointments', 'profile', 'availability'].includes(requestedSection)
    ? requestedSection
    : 'dashboard'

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
              <div className="doctor-top-nav" role="group" aria-label="Doctor dashboard navigation">
                {[
                  ['dashboard', 'Dashboard'],
                  ['appointments', 'Appointments'],
                  ['profile', 'My Profile'],
                  ['availability', 'Availability'],
                ].map(([section, label]) => (
                  <Link
                    key={section}
                    className={`doctor-top-link${location.pathname === '/doctor' && doctorSection === section ? ' active' : ''}`}
                    to={`/doctor?section=${section}`}
                  >
                    {label}
                  </Link>
                ))}
              </div>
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
