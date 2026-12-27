import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { ShopError, check } from '../../shared/shop.js'
import { errors, notFound } from './middleware/errors.js'
import { sessions } from './middleware/session.js'
import { accountRoutes } from './routes/account.js'
import { orderRoutes } from './routes/orders.js'
import { productRoutes } from './routes/products.js'

const PAGE = fileURLToPath(new URL('../../client/dist', import.meta.url))

export function createApp({ config, shop, payments, sendMail, limit = 20 }) {
  const app = express()
  const session = sessions(config)
  const slow = rateLimit({ windowMs: 15 * 60_000, limit, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many tries. Wait 15 minutes and try again.' } })
  app.set('trust proxy', config.proxies)
  // Product photos can come from any address the owner pastes.
  app.use(helmet({ contentSecurityPolicy: { directives: { 'img-src': ["'self'", 'data:', 'https:'] } } }))

  // Stripe signs the raw text, so this comes before the JSON reader.
  app.post('/api/stripe', express.raw({ type: 'application/json' }), async (request, response) => {
    if (!payments) throw new ShopError(503, 'Payments are not set up.')
    let event
    try { event = payments.read(request.body, request.headers['stripe-signature']) } catch { throw new ShopError(400, 'This message is not from Stripe.') }
    if (event.paid) await settle(shop, payments, event)
    if (event.dropped) await shop.dropUnpaid(event.number)
    response.json({ received: true })
  })

  app.use(express.json({ limit: '50kb' }), cookieParser())
  app.get('/api/health', (_request, response) => response.json({ status: 'ok', checkout: Boolean(payments) }))
  app.use('/api', session.read)
  app.use('/api/products', productRoutes({ shop }))
  app.use('/api/orders', orderRoutes({ shop, payments, slow }))
  app.use('/api/account', accountRoutes({ session, slow }))
  app.post('/api/contact', slow, async (request, response) => {
    const message = check(request.body, { name: { label: 'your name', max: 80 }, email: { label: 'your email', email: true }, message: { label: 'the message', max: 4000 } })
    if (!sendMail) throw new ShopError(503, 'Messages can\'t be sent at the moment.')
    await sendMail(message)
    response.status(204).end()
  })
  app.use('/api', notFound)

  // In production the server also hands out the built shop, so one address is enough.
  if (existsSync(PAGE)) app.use(express.static(PAGE), (_request, response) => response.sendFile('index.html', { root: PAGE }))
  app.use(errors)
  return app
}

/** A payment can arrive just after the order ran out of time. Then the pieces may be gone, so the money goes back. */
async function settle(shop, payments, { number, payment }) {
  const order = await shop.markPaid(number, payment)
  if (order.status === 'cancelled') await payments.refund(payment)
}
