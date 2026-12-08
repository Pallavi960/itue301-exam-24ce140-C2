const Doctor = require('../models/Doctor')

async function getDoctors(req, res) {
  try {
    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')

    return res.json({
      success: true,
      doctors,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch doctors.',
    })
  }
}

async function toggleDoctorAvailability(req, res) {
  try {
    const doctor = await Doctor.findById(req.params.id)

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      })
    }

    doctor.isAvailable = !doctor.isAvailable
    await doctor.save()

    return res.json({
      success: true,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
        isAvailable: doctor.isAvailable,
      },
    })
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid doctor id.' })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update doctor availability.',
    })
  }
}

module.exports = { getDoctors, toggleDoctorAvailability }
