const mongoose = require('mongoose')

const resourceSchema = new mongoose.Schema(
  {
    batchName: { type: String, required: true, trim: true, index: true },
    category: { type: String, enum: ['document', 'video'], required: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

resourceSchema.index({ batchName: 1, category: 1, title: 1 }, { unique: true })

module.exports = mongoose.model('Resource', resourceSchema)
