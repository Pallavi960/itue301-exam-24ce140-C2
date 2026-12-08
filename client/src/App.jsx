import { Link, Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import DoctorPanel from './pages/DoctorPanel.jsx'
import { useAuth } from './context/AuthContext.jsx'

function HomePage() {
  const { user } = useAuth()

  return (
    <section className="hero-card">
      <div className="hero-copy">
        <p className="eyebrow">CARE THAT FITS YOUR SCHEDULE</p>
        <h1>Your health, made simpler.</h1>
        <p>Find a doctor, choose a convenient time, and keep your appointments in one place.</p>
        <Link className="button button-primary" to={user ? '/book' : '/login'}>
          Book an appointment
        </Link>
      </div>
      <div className="hero-mark" aria-hidden="true">＋</div>
    </section>
  )
}

function App() {
  return (
    <>
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute><DoctorPanel /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App
