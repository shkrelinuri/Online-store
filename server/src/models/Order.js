import mongoose from 'mongoose'

const step = { _id: false, status: String, at: String }
const line = { _id: false, slug: String, variant: String, name: String, garment: String, image: String, color: String, hex: String, size: String, price: Number, quantity: Number }

const schema = new mongoose.Schema({
  number: { type: String, required: true, unique: true },
  /** Lets someone without an account open their own order from the link they got. */
  key: { type: String, required: true },
  userId: { type: String, default: null, index: true },
  email: { type: String, required: true },
  address: { _id: false, recipient: String, line1: String, city: String, postalCode: String, country: String },
  // The name and price are copied, so an old order does not change when the product does.
  lines: [line],
  code: { type: String, default: '' },
  speed: { type: String, default: 'standard' },
  wrap: { type: Boolean, default: false },
  note: { type: String, default: '' },
  subtotal: Number,
  discount: { type: Number, default: 0 },
  wrapping: { type: Number, default: 0 },
  shipping: Number,
  total: Number,
  status: { type: String, enum: ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled'], required: true, index: true },
  history: [step],
  payment: { type: String, default: '' },
  createdAt: { type: String, index: true },
  holdUntil: String,
}, { versionKey: false })

export const Order = mongoose.model('Order', schema)
