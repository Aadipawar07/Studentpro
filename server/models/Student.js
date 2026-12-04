const crypto = require('node:crypto')
const { promisify } = require('node:util')
const mongoose = require('mongoose')

const scrypt = promisify(crypto.scrypt)
const passwordSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    gender: { type: String, required: true, trim: true },
    batchName: { type: String, required: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 8, select: false },
    instituteName: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, result) {
        delete result.password
        delete result.__v
        return result
      },
    },
  },
)

passwordSchema.pre('save', async function hashModifiedPassword() {
  if (!this.isModified('password')) return

  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = await scrypt(this.password, salt, 64)
  this.password = `scrypt$${salt}$${derivedKey.toString('hex')}`
})

passwordSchema.methods.verifyPassword = async function verifyPassword(candidate) {
  const [scheme, salt, storedKey] = this.password.split('$')
  if (scheme !== 'scrypt' || !salt || !storedKey) return false

  const expected = Buffer.from(storedKey, 'hex')
  const actual = await scrypt(candidate, salt, expected.length)
  return expected.length > 0 && crypto.timingSafeEqual(expected, actual)
}

module.exports = mongoose.model('Student', passwordSchema)
