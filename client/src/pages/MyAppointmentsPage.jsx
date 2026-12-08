import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import apiRequest from '../services/api.js'

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visitTypeFilter, setVisitTypeFilter] = useState('all')
  const [cancellingAppointmentNo, setCancellingAppointmentNo] = useState('')
  const [cancelMessage, setCancelMessage] = useState('')
  const [cancelError, setCancelError] = useState('')
  const { token, role, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    async function loadAppointments() {
      try {
        const result = await apiRequest('/appointments/my', { token })
        if (isMounted) setAppointments(result.appointments || [])
      } catch (requestError) {
        if (requestError.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        if (requestError.status === 403 && role === 'doctor') {
          navigate('/doctor', { replace: true })
          return
        }

        if (isMounted) {
          setError('Unable to load your appointments. Please try again.')
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadAppointments()

    return () => {
      isMounted = false
    }
  }, [token, role, logout, navigate])

  async function handleCancel(appointmentNo) {
    if (cancellingAppointmentNo) return

    const selectedAppointment = appointments.find(
      (appointment) => appointment.appointmentNo === appointmentNo,
    )
    if (!selectedAppointment) return

    setCancellingAppointmentNo(appointmentNo)
    setCancelMessage('')
    setCancelError('')

    try {
      const result = await apiRequest(`/appointments/${selectedAppointment._id}/cancel`, {
        method: 'PATCH',
        token,
      })
      const updatedAppointment = result.appointment

      setAppointments((currentAppointments) => currentAppointments.map((appointment) => (
        appointment._id === updatedAppointment._id
          ? { ...appointment, ...updatedAppointment, doctorId: appointment.doctorId }
          : appointment
      )))
      setCancelMessage(`Appointment ${appointmentNo} was cancelled successfully.`)
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setCancelError(requestError.message)
    } finally {
      setCancellingAppointmentNo('')
    }
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter
    const matchesVisitType = visitTypeFilter === 'all' || appointment.visitType === visitTypeFilter
    return matchesStatus && matchesVisitType
  })

  return (
    <section>
      <div className="page-heading heading-row">
        <div>
          <p className="eyebrow">YOUR CARE, ORGANIZED</p>
          <h1>My appointments</h1>
          <p className="muted">Review upcoming visits and your appointment history.</p>
        </div>
        <span className="count-pill">{filteredAppointments.length} appointments</span>
      </div>

      <div className="appointment-filters">
        <label htmlFor="statusFilter">Status
          <select id="statusFilter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>
        <label htmlFor="visitTypeFilter">Visit type
          <select id="visitTypeFilter" value={visitTypeFilter} onChange={(event) => setVisitTypeFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>

      {cancelMessage && <p className="success-message page-feedback" role="status">{cancelMessage}</p>}
      {cancelError && <p className="form-error page-feedback" role="alert">{cancelError}</p>}

      {loading ? (
        <p className="muted" role="status">Loading appointments...</p>
      ) : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : filteredAppointments.length > 0 ? (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
              isCancelling={cancellingAppointmentNo === appointment.appointmentNo}
            />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">+</span>
          <h2>No appointments yet</h2>
          <p>Your booked appointments will appear here.</p>
        </div>
      ) : (
        <div className="empty-state">
          <h2>No matching appointments</h2>
          <p>Try changing one or both filters.</p>
        </div>
      )}
    </section>
  )
}

export default MyAppointmentsPage
