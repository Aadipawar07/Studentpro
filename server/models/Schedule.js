const mongoose = require('mongoose')

const scheduleSchema = new mongoose.Schema(
  {
    batchName: { type: String, required: true, trim: true, index: true },
    date: { type: Date, required: true, index: true },
    type: { type: String, enum: ['Lecture', 'Test'], required: true },
    subject: { type: String, required: true, trim: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
    facultyName: { type: String, required: true, trim: true },
    topics: { type: [String], default: [] },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Schedule', scheduleSchema)
