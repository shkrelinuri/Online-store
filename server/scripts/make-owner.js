// Gives an existing account access to the owner side: npm run make-owner -w server -- you@example.com
import mongoose from 'mongoose'
import { User } from '../src/models/User.js'

const email = process.argv[2]?.trim().toLowerCase()
if (!email || !process.env.MONGO_URI) {
  console.error('Usage: npm run make-owner -w server -- you@example.com (with MONGO_URI in server/.env)')
  process.exit(1)
}
await mongoose.connect(process.env.MONGO_URI)
const { matchedCount } = await User.updateOne({ email }, { $set: { role: 'owner' } })
console.log(matchedCount ? `${email} is now an owner.` : `No account with ${email}. Sign up in the shop first.`)
await mongoose.disconnect()
