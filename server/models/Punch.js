const mongoose = require('mongoose')

const punchSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    direction: { type: String, enum: ['IN', 'OUT'], required: true },
    punchTime: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Punch', punchSchema)
