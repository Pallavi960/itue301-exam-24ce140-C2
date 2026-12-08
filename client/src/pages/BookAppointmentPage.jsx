import { useEffect, useState } from 'react'
import apiRequest from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30',
]

function getTodayDate() {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  return today.toISOString().slice(0, 10)
}

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isBooking, setIsBooking] = useState(false)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [loadError, setLoadError] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const { token } = useAuth()

  useEffect(() => {
    async function loadDoctors() {
      try {
        const result = await apiRequest('/doctors')
        setDoctors(result.doctors || [])
      } catch (requestError) {
        setLoadError(requestError.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadDoctors()
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0

  async function handleSubmit(event) {
    event.preventDefault()
    setBookingError('')
    setSuccessMessage('')

    if (date < getTodayDate()) {
      setBookingError('Date cannot be in the past.')
      return
    }

    setIsBooking(true)

    try {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      })

      setSuccessMessage(`Appointment booked successfully. Appointment number: ${result.appointment.appointmentNo}`)
      setDoctorId('')
      setDate('')
      setTimeSlot('')
      setVisitType('in-person')
    } catch (requestError) {
      setBookingError(requestError.message)
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">PLAN YOUR VISIT</p>
        <h1>Book an appointment</h1>
        <p className="muted">Choose a doctor and a time that works for you.</p>
      </div>

      <form className="form-card form-grid" onSubmit={handleSubmit}>
        <div className="field-wide">
          <label htmlFor="doctorId">Doctor</label>
          {isLoading ? (
            <p className="muted" role="status">Loading doctors...</p>
          ) : loadError ? (
            <p className="form-error" role="alert">{loadError}</p>
          ) : (
            <select
              id="doctorId"
              value={doctorId}
              onChange={(event) => setDoctorId(event.target.value)}
              required
            >
              <option value="" disabled>Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                  {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}
                  {doctor.isAvailable ? '' : ' · Unavailable'}
                </option>
              ))}
            </select>
          )}
        </div>

        <label htmlFor="appointmentDate">Date
          <input
            id="appointmentDate"
            type="date"
            value={date}
            min={getTodayDate()}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>

        <label htmlFor="timeSlot">Time slot
          <select
            id="timeSlot"
            value={timeSlot}
            onChange={(event) => setTimeSlot(event.target.value)}
            required
          >
            <option value="" disabled>Select a time</option>
            {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </label>

        <fieldset className="field-wide visit-options">
          <legend>Visit type</legend>
          <label>
            <input
              type="radio"
              name="visitType"
              value="in-person"
              required
              checked={visitType === 'in-person'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            In-person
          </label>
          <label>
            <input
              type="radio"
              name="visitType"
              value="video"
              checked={visitType === 'video'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            Video consultation
          </label>
        </fieldset>

        <p className="field-wide payable-fee">Payable fee: ₹{payableFee}</p>

        {bookingError && <p className="field-wide form-error" role="alert">{bookingError}</p>}
        {successMessage && <p className="field-wide success-message" role="status">{successMessage}</p>}

        <div className="field-wide form-footer">
          <span className="muted">The final fee is confirmed by the clinic server.</span>
          <button
            className="button button-primary"
            type="submit"
            disabled={isBooking || isLoading || Boolean(loadError)}
          >
            {isBooking ? 'Booking...' : 'Book Appointment'}
          </button>
        </div>
        {isBooking && <p className="field-wide muted" role="status">Booking your appointment...</p>}
      </form>
    </section>
  )
}

export default BookAppointmentPage
