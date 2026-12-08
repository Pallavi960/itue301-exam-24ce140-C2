require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Doctor = require('../models/Doctor')

const doctors = [
  {
    name: 'Dr. Meera Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Arjun Patel',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Rao',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false,
  },
]

async function seedDoctors() {
  try {
    await connectDB()

    for (const doctor of doctors) {
      await Doctor.updateOne(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, runValidators: true },
      )
    }

    console.log('Three doctors are ready in the database.')
  } catch (error) {
    console.error('Unable to seed doctors.')
    console.error(error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedDoctors()
