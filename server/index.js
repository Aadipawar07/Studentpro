require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const apiRoutes = require('./routes/api')

const app = express()
const port = Number(process.env.PORT || 5000)
const mongoUri = process.env.MONGODB_URI

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use('/api', apiRoutes)

app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found' })
})

app.use((error, _request, response, _next) => {
  if (response.headersSent) return

  let statusCode = error.statusCode || 500
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400
  } else if (error.code === 11000) {
    statusCode = 409
  }

  if (statusCode >= 500) {
    console.error('API error:', error)
  }
  response.status(statusCode).json({ error: error.message || 'Internal server error' })
})

if (!mongoUri) {
  throw new Error('MONGODB_URI is required')
}

mongoose.connect(mongoUri).catch((error) => {
  console.error('MongoDB connection failed:', error.message)
})

const server = app.listen(port, () => {
  console.log(`Coaching portal API listening on port ${port}`)
})

module.exports = { app, server }
