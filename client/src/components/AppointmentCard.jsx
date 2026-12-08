const statusColors = {
  booked: '#2563eb',
  'checked-in': '#0f9b8e',
  'in-consultation': '#e88724',
  completed: '#26945b',
  cancelled: '#7b8492',
}

function formatDate(date) {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return date

  const day = String(parsedDate.getUTCDate()).padStart(2, '0')
  const month = String(parsedDate.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${parsedDate.getUTCFullYear()}`
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  isCancelling = false,
}) {
  const statusColor = statusColors[status] || statusColors.cancelled

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">APPOINTMENT {appointmentNo}</p>
          <h3>{doctorName}</h3>
        </div>
        <span className="status-badge" style={{ color: statusColor, borderColor: statusColor }}>
          {status}
        </span>
      </div>
      <div className="appointment-details">
        <span><strong>Date</strong>{formatDate(date)}</span>
        <span><strong>Time</strong>{timeSlot}</span>
        <span><strong>Visit type</strong>{visitType === 'video' ? <b className="video-tag">VIDEO</b> : 'In-person'}</span>
        <span><strong>Fee</strong>₹{fee}</span>
      </div>
      {status === 'booked' && (
        <button className="button button-outline cancel-button" type="button" disabled={isCancelling} onClick={() => onCancel(appointmentNo)}>
          {isCancelling ? 'Cancelling...' : 'Cancel appointment'}
        </button>
      )}
    </article>
  )
}

export default AppointmentCard
