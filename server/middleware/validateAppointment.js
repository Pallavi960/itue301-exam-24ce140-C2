const mongoose = require('mongoose')

const allowedTimeSlots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30',
]

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    })
  }

  const appointmentDate = new Date(date)
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  if (!date || Number.isNaN(appointmentDate.getTime()) || appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: 'Date must be valid and cannot be in the past.',
    })
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: 'A valid timeSlot is required.',
    })
  }

  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be in-person or video.',
    })
  }

  next()
}

module.exports = validateAppointment
