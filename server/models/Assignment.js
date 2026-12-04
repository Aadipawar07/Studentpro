const mongoose = require('mongoose')

const assignmentSchema = new mongoose.Schema(
  {
    batchName: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    dueDate: { type: Date, required: true, index: true },
    fileUrl: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

assignmentSchema.index({ batchName: 1, title: 1 }, { unique: true })

module.exports = mongoose.model('Assignment', assignmentSchema)
