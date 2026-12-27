import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  /** Only the make-owner script changes this. No request can. */
  role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
  /** Goes up when the password changes, which signs out every other device. */
  session: { type: Number, default: 0 },
  addresses: [{ _id: false, id: String, recipient: String, line1: String, city: String, postalCode: String, country: String }],
}, { versionKey: false })

export const User = mongoose.model('User', schema)
