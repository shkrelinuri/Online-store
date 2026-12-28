import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  details: [String],
  category: { type: String, required: true },
  garment: { type: String, required: true },
  image: { type: String, default: '' },
  label: { type: String, default: '' },
  who: { type: String, default: 'Unisex' },
  fit: { type: String, default: 'True to size' },
  was: { type: Number, default: 0 },
  price: { type: Number, required: true, min: 0 },
  colors: [{ _id: false, name: String, hex: String }],
  sizes: [String],
  /** Pieces left for each colour in each size, such as { "ink-m": 4 }. */
  stock: { type: mongoose.Schema.Types.Mixed, required: true },
  active: { type: Boolean, default: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
}, { versionKey: false, minimize: false })

export const Product = mongoose.model('Product', schema)
