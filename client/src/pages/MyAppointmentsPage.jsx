function MyAppointmentsPage() {
  return (
    <section>
      <div className="page-heading heading-row">
        <div>
          <p className="eyebrow">YOUR CARE, ORGANIZED</p>
          <h1>My appointments</h1>
          <p className="muted">Review upcoming visits and your appointment history.</p>
        </div>
        <span className="count-pill">0 appointments</span>
      </div>
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">＋</span>
        <h2>No appointments yet</h2>
        <p>Your booked appointments will appear here.</p>
      </div>
    </section>
  )
}

export default MyAppointmentsPage
