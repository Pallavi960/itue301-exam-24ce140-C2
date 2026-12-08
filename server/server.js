require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const requestLogger = require('./middleware/requestLogger')
const authRoutes = require('./routes/authRoutes')
const doctorRoutes = require('./routes/doctorRoutes')
const appointmentRoutes = require('./routes/appointmentRoutes')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use(requestLogger)

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/doctors', doctorRoutes)
app.use('/api/v1/appointments', appointmentRoutes)

app.get('/api/v1/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working successfully.',
  })
})

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors || {}).map((item) => item.message)
    return res.status(400).json({
      success: false,
      message: messages.length ? messages.join(', ') : 'Validation failed.',
    })
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists.',
    })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${error.path}.`,
    })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Request body contains invalid JSON.',
    })
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  })
})

async function startServer() {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB connection failed.')
    console.error(error.message)
    process.exit(1)
  }
}

startServer()
