const Doctor = require('../models/Doctor')
const cache = require('../config/cache')

const DOCTORS_CACHE_KEY = 'doctors:all'

async function getDoctors(req, res) {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY)

    if (cachedDoctors !== undefined) {
      res.set('X-Cache', 'HIT')
      return res.json({
        success: true,
        doctors: cachedDoctors,
      })
    }

    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')

    cache.set(DOCTORS_CACHE_KEY, doctors, 60)
    res.set('X-Cache', 'MISS')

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
    const doctor = await Doctor.findOne({ _id: req.params.id, userId: req.user.id })

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      })
    }

    doctor.isAvailable = !doctor.isAvailable
    await doctor.save()
    cache.del(DOCTORS_CACHE_KEY)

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
