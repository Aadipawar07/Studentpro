const mongoose = require('mongoose')

const testResultSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    testCode: { type: String, required: true, trim: true, index: true },
    testDate: { type: Date, required: true },
    subjects: { type: [String], default: [] },
    marksObtained: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
    rank: { type: Number, required: true, min: 1 },
  },
  { timestamps: true },
)

testResultSchema.index({ studentId: 1, testCode: 1 }, { unique: true })

module.exports = mongoose.model('TestResult', testResultSchema)
