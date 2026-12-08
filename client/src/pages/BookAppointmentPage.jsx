function BookAppointmentPage() {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">PLAN YOUR VISIT</p>
        <h1>Book an appointment</h1>
        <p className="muted">Choose a doctor and a time that works for you.</p>
      </div>
      <form className="form-card form-grid" onSubmit={handleSubmit}>
        <label className="field-wide">Doctor
          <select defaultValue="" required>
            <option value="" disabled>Select a doctor</option>
            <option>Dr. Meera Sharma · Cardiology</option>
            <option>Dr. Arjun Patel · Dermatology</option>
          </select>
        </label>
        <label>Date
          <input type="date" required />
        </label>
        <label>Time slot
          <select defaultValue="" required>
            <option value="" disabled>Select a time</option>
            <option>09:00</option><option>09:30</option><option>10:00</option><option>10:30</option>
            <option>11:00</option><option>11:30</option><option>12:00</option><option>12:30</option>
          </select>
        </label>
        <fieldset className="field-wide visit-options">
          <legend>Visit type</legend>
          <label><input type="radio" name="visitType" value="in-person" defaultChecked /> In-person</label>
          <label><input type="radio" name="visitType" value="video" /> Video consultation</label>
        </fieldset>
        <div className="field-wide form-footer">
          <span className="muted">Appointment details can be reviewed before confirmation.</span>
          <button className="button button-primary" type="submit">Continue</button>
        </div>
      </form>
    </section>
  )
}

export default BookAppointmentPage
