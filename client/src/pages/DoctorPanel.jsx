import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import apiRequest from '../services/api.js'

const nextStatuses = {
  booked: { status: 'checked-in', label: 'Check In' },
  'checked-in': { status: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { status: 'completed', label: 'Complete Visit' },
}

function formatDate(date) {
  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return '—'
  return `${String(parsedDate.getUTCDate()).padStart(2, '0')}/${String(parsedDate.getUTCMonth() + 1).padStart(2, '0')}/${parsedDate.getUTCFullYear()}`
}

function formatStatus(status = '') {
  return status.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
}

function DoctorPanel() {
  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState('')
  const [updatingAvailability, setUpdatingAvailability] = useState(false)
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const sectionValue = searchParams.get('section')
  const activeSection = ['dashboard', 'appointments', 'profile', 'availability'].includes(sectionValue)
    ? sectionValue
    : 'dashboard'

  function goToSection(section) {
    setSearchParams({ section })
    setActionError('')
    setMessage('')
  }

  useEffect(() => {
    let isMounted = true

    async function loadDoctorDashboard() {
      try {
        const result = await apiRequest('/appointments/doctor', { token })
        if (isMounted) {
          setDoctor(result.doctor)
          setAppointments(result.appointments || [])
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        if (isMounted) setError(requestError.message || 'Unable to load the doctor dashboard.')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadDoctorDashboard()
    return () => { isMounted = false }
  }, [token, logout, navigate])

  async function handleStatusUpdate(appointment) {
    const nextStatus = nextStatuses[appointment.status]
    if (!nextStatus || updatingAppointmentId) return

    setUpdatingAppointmentId(appointment._id)
    setActionError('')
    setMessage('')
    try {
      const result = await apiRequest(`/appointments/${appointment._id}/status`, {
        method: 'PATCH', token, body: { status: nextStatus.status },
      })
      const updated = result.appointment
      setAppointments((current) => current.map((item) => (
        item._id === updated._id ? { ...item, ...updated, patientId: item.patientId } : item
      )))
      setMessage(`${appointment.appointmentNo} updated to ${formatStatus(nextStatus.status)}.`)
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      setActionError(requestError.message)
    } finally {
      setUpdatingAppointmentId('')
    }
  }

  async function toggleAvailability() {
    if (!doctor || updatingAvailability) return
    setUpdatingAvailability(true)
    setActionError('')
    setMessage('')
    try {
      const result = await apiRequest(`/doctors/${doctor.id}`, { method: 'PATCH', token })
      setDoctor((current) => ({ ...current, ...result.doctor, id: result.doctor.id }))
      setMessage(`Availability updated: ${result.doctor.isAvailable ? 'Available' : 'Unavailable'}.`)
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      setActionError(requestError.message)
    } finally {
      setUpdatingAvailability(false)
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const todaysAppointments = appointments.filter((item) => new Date(item.date).toISOString().slice(0, 10) === today)
  const pendingAppointments = appointments.filter((item) => item.status === 'booked')
  const completedAppointments = appointments.filter((item) => item.status === 'completed')
  const filteredAppointments = appointments.filter((item) => (
    (statusFilter === 'all' || item.status === statusFilter) &&
    (!dateFilter || new Date(item.date).toISOString().slice(0, 10) === dateFilter)
  ))

  if (loading) return <p className="muted" role="status">Loading doctor dashboard...</p>
  if (error) return <p className="form-error" role="alert">{error}</p>

  function renderAppointment(appointment, compact = false) {
    const nextStatus = nextStatuses[appointment.status]
    return (
      <article className={`doctor-appointment-card${compact ? ' compact' : ''}`} key={appointment._id}>
        <div className="doctor-appointment-header">
          <div>
            <p className="eyebrow">{appointment.appointmentNo}</p>
            <h3>{appointment.patientId?.name || 'Patient'}</h3>
            <p className="muted">{appointment.patientId?.phone || 'Phone not available'}</p>
          </div>
          <span className={`status-badge status-${appointment.status}`}>{formatStatus(appointment.status)}</span>
        </div>
        <div className="doctor-appointment-details">
          <span><strong>Date</strong>{formatDate(appointment.date)}</span>
          <span><strong>Time</strong>{appointment.timeSlot}</span>
          <span><strong>Visit type</strong>{appointment.visitType === 'video' ? 'Video' : 'In-person'}</span>
          <span><strong>Status</strong>{formatStatus(appointment.status)}</span>
        </div>
        {!compact && nextStatus && (
          <button
            className="button button-primary doctor-status-button"
            type="button"
            disabled={Boolean(updatingAppointmentId)}
            onClick={() => handleStatusUpdate(appointment)}
          >
            {updatingAppointmentId === appointment._id ? 'Updating...' : nextStatus.label}
          </button>
        )}
      </article>
    )
  }

  return (
    <section className="doctor-dashboard">
      <div className="doctor-section-content">
        {(message || actionError) && (
          <p className={`${actionError ? 'form-error' : 'success-message'} doctor-feedback`} role={actionError ? 'alert' : 'status'}>
            {actionError || message}
          </p>
        )}

        {activeSection === 'dashboard' && (
          <>
            <div className="doctor-section-heading">
              <div><p className="eyebrow">DOCTOR WORKSPACE</p><h1>Dashboard</h1><p className="muted">Welcome back, {doctor.name}.</p></div>
              <span className={`availability-badge ${doctor.isAvailable ? 'is-available' : 'is-unavailable'}`}>{doctor.isAvailable ? 'Available' : 'Unavailable'}</span>
            </div>
            <div className="doctor-stats">
              <article className="doctor-stat"><span>Total appointments</span><strong>{appointments.length}</strong></article>
              <article className="doctor-stat"><span>Today's appointments</span><strong>{todaysAppointments.length}</strong></article>
              <article className="doctor-stat"><span>Pending</span><strong>{pendingAppointments.length}</strong></article>
              <article className="doctor-stat"><span>Completed</span><strong>{completedAppointments.length}</strong></article>
            </div>
            <div className="doctor-list-heading"><div><h2>Recent appointments</h2><p className="muted">Your latest scheduled patient visits.</p></div><button className="text-button" type="button" onClick={() => goToSection('appointments')}>View all</button></div>
            {appointments.length ? <div className="doctor-appointment-list">{appointments.slice(-3).reverse().map((item) => renderAppointment(item, true))}</div> : <div className="empty-state"><h2>No appointments yet</h2><p>Appointments assigned to you will appear here.</p></div>}
          </>
        )}

        {activeSection === 'appointments' && (
          <>
            <div className="doctor-section-heading"><div><p className="eyebrow">PATIENT VISITS</p><h1>Appointments</h1><p className="muted">Review and update your assigned appointments.</p></div></div>
            <div className="doctor-filters">
              <label htmlFor="doctorStatusFilter">Status
                <select id="doctorStatusFilter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">All statuses</option><option value="booked">Booked</option><option value="checked-in">Checked-in</option><option value="in-consultation">In consultation</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                </select>
              </label>
              <label htmlFor="doctorDateFilter">Appointment date
                <input id="doctorDateFilter" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
              </label>
              {(statusFilter !== 'all' || dateFilter) && <button className="text-button clear-filters" type="button" onClick={() => { setStatusFilter('all'); setDateFilter('') }}>Clear filters</button>}
            </div>
            {filteredAppointments.length ? <div className="doctor-appointment-list">{filteredAppointments.map((item) => renderAppointment(item))}</div> : <div className="empty-state"><h2>{appointments.length ? 'No matching appointments' : 'No appointments yet'}</h2><p>{appointments.length ? 'Adjust the status or date filter.' : 'Appointments assigned to you will appear here.'}</p></div>}
          </>
        )}

        {activeSection === 'profile' && (
          <>
            <div className="doctor-section-heading"><div><p className="eyebrow">ACCOUNT DETAILS</p><h1>My Profile</h1><p className="muted">Your clinic profile information.</p></div></div>
            <div className="doctor-profile-card">
              <div className="doctor-profile-header">
                <div className="profile-avatar">
                  {doctor.name.replace(/^Dr\.?\s*/i, '').split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('') || 'D'}
                </div>
                <div className="profile-identity">
                  <p className="eyebrow">DOCTOR PROFILE</p>
                  <h2>{doctor.name}</h2>
                  <span className="profile-specialization">{doctor.specialization}</span>
                </div>
                <span className={`availability-badge ${doctor.isAvailable ? 'is-available' : 'is-unavailable'}`}>
                  <span className={`availability-dot ${doctor.isAvailable ? 'available' : 'unavailable'}`} />
                  {doctor.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="profile-details">
                <div><span>Specialization</span><strong>{doctor.specialization}</strong></div>
                <div><span>Consultation fee</span><strong>₹{doctor.consultationFee}</strong><small>Per appointment</small></div>
                <div><span>Availability</span><strong className={doctor.isAvailable ? 'profile-available' : 'profile-unavailable'}>{doctor.isAvailable ? 'Available' : 'Unavailable'}</strong></div>
              </div>
            </div>
          </>
        )}

        {activeSection === 'availability' && (
          <>
            <div className="doctor-section-heading"><div><p className="eyebrow">SCHEDULE SETTINGS</p><h1>Availability</h1><p className="muted">Control whether patients can book with you.</p></div></div>
            <div className="availability-panel">
              <div className={`availability-large-icon ${doctor.isAvailable ? 'is-available' : 'is-unavailable'}`} aria-hidden="true">{doctor.isAvailable ? '✓' : '—'}</div>
              <p className="eyebrow">CURRENT STATUS</p>
              <h2>{doctor.isAvailable ? 'You are available' : 'You are unavailable'}</h2>
              <p className="muted">{doctor.isAvailable ? 'Patients can book appointments with you.' : 'New appointments cannot be booked with you right now.'}</p>
              <button className="button button-primary" type="button" onClick={toggleAvailability} disabled={updatingAvailability}>
                {updatingAvailability ? 'Updating...' : doctor.isAvailable ? 'Set Unavailable' : 'Set Available'}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default DoctorPanel
