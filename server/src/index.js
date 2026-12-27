import mongoose from 'mongoose'
import { Resend } from 'resend'
import { CATALOG } from '../../shared/catalog.js'
import { createShop } from '../../shared/shop.js'
import { createApp } from './app.js'
import { readConfig } from './config.js'
import { Product } from './models/Product.js'
import { mongoStore } from './mongo-store.js'
import { stripePayments } from './payments.js'

const config = readConfig()
await mongoose.connect(config.mongoUri)
if (!(await Product.exists({}))) {
  const now = Date.now()
  await Product.insertMany(CATALOG.map((product, index) => ({ ...product, createdAt: new Date(now - index * 1000).toISOString() })))
  console.log(`Added the first ${CATALOG.length} products.`)
}

const shop = createShop(mongoStore)
const resend = config.resendKey && config.mailTo && new Resend(config.resendKey)
const sendMail = resend ? async ({ name, email, message }) => {
  const { error } = await resend.emails.send({ from: config.mailFrom, to: config.mailTo, replyTo: email, subject: 'Message from the shop', text: `${name} <${email}>\n\n${message}` })
  if (error) throw new Error(error.message)
} : undefined

// Stripe tells us when a payment page runs out. This catches the ones it could not tell us about.
setInterval(() => shop.dropExpired().catch(console.error), 5 * 60_000).unref()

createApp({ config, shop, sendMail, payments: stripePayments(config) }).listen(config.port, () => console.log(`Shop is open on http://localhost:${config.port}`))
