const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')

const appointmentStatuses = ['booked', 'checked-in', 'in-consultation', 'completed']

async function createAppointmentNumber() {
  let appointmentNo

  do {
    appointmentNo = `MS${Date.now()}${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`
  } while (await Appointment.exists({ appointmentNo }))

  return appointmentNo
}

async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body
    const doctor = await Doctor.findById(doctorId)

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Doctor does not exist or is not available.',
      })
    }

    const appointmentDate = new Date(date)
    appointmentDate.setUTCHours(0, 0, 0, 0)

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    })

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: 'This doctor already has an appointment for that date and time.',
      })
    }

    const fee = visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee

    const appointment = await Appointment.create({
      appointmentNo: await createAppointmentNumber(),
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
    })

    await appointment.populate('doctorId', 'name specialization')

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment,
    })
  } catch (error) {
    return next(error)
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization')

    return res.json({ success: true, appointments })
  } catch (error) {
    return next(error)
  }
}

async function getDoctorAppointments(req, res, next) {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id })

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile is not linked to this account.',
      })
    }

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .sort({ date: 1, timeSlot: 1 })
      .populate('patientId', 'name phone')

    return res.json({
      success: true,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
        isAvailable: doctor.isAvailable,
      },
      appointments,
    })
  } catch (error) {
    return next(error)
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' })
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not own this appointment.' })
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' })
    }

    appointment.status = 'cancelled'
    await appointment.save()

    return res.json({ success: true, message: 'Appointment cancelled.', appointment })
  } catch (error) {
    return next(error)
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const { status } = req.body

    if (!appointmentStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status.' })
    }

    const doctor = await Doctor.findOne({ userId: req.user.id })

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile is not linked to this account.',
      })
    }

    const appointment = await Appointment.findById(req.params.id)

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' })
    }

    if (appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'This appointment belongs to another doctor.' })
    }

    const currentIndex = appointmentStatuses.indexOf(appointment.status)
    const requestedIndex = appointmentStatuses.indexOf(status)

    if (requestedIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: 'Appointment status must move to the next step in order.',
      })
    }

    appointment.status = status
    await appointment.save()

    return res.json({ success: true, message: 'Appointment status updated.', appointment })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
}
