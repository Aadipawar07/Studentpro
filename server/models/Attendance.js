const mongoose = require('mongoose')

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    subject: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true, default: 'default' },
    status: { type: String, enum: ['present', 'absent'], required: true },
  },
  { timestamps: true },
)

attendanceSchema.index(
  { studentId: 1, date: 1, subject: 1, timeSlot: 1 },
  { unique: true },
)

module.exports = mongoose.model('Attendance', attendanceSchema)
