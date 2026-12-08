require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Appointment = require('../models/Appointment')

async function rebuildIndexes() {
  try {
    await connectDB()
    console.log('\n=== Rebuilding Appointment Indexes ===\n')

    // Drop all indexes except _id
    await Appointment.collection.dropIndexes()
    console.log('✓ Dropped existing indexes')

    // Recreate indexes from schema
    await Appointment.syncIndexes()
    console.log('✓ Rebuilt indexes from schema')

    // Show current indexes
    const indexes = await Appointment.collection.getIndexes()
    console.log('\nCurrent indexes:')
    Object.keys(indexes).forEach((name) => {
      console.log(`  - ${name}`)
    })

    console.log('\n=== Index Rebuild Complete ===\n')
  } catch (error) {
    console.error('Error rebuilding indexes:')
    console.error(error.message)
  } finally {
    await mongoose.disconnect()
  }
}

rebuildIndexes()
