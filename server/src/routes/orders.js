import crypto from 'node:crypto'
import { Router } from 'express'
import { ShopError } from '../../../shared/shop.js'
import { owner, signedIn } from '../middleware/session.js'

const same = (one, two) => crypto.timingSafeEqual(crypto.createHash('sha256').update(one).digest(), crypto.createHash('sha256').update(two).digest())

export function orderRoutes({ shop, payments, slow }) {
  const routes = Router()

  /** Keeps the pieces for this person and sends them to the payment page. */
  routes.post('/', slow, async (request, response) => {
    if (!payments) throw new ShopError(503, 'Checkout is closed at the moment. Your bag is kept.')
    const { items, address, email, extras } = request.body ?? {}
    const order = await shop.placeOrder({ items, address, email, extras: extras ?? undefined, userId: request.user ? String(request.user._id) : null })
    try {
      const url = await payments.open(order)
      response.status(201).json({ url, number: order.number })
    } catch (error) {
      await shop.dropUnpaid(order.number)
      console.error(error)
      throw new ShopError(502, 'The payment page could not be opened. You were not charged. Try again in a minute.')
    }
  })
  routes.get('/', signedIn, async (request, response) => response.json(await shop.orders({ userId: String(request.user._id) })))
  routes.get('/all', owner, async (_request, response) => response.json({ orders: await shop.orders(), summary: await shop.summary() }))
  routes.get('/:number', async (request, response) => {
    const order = await shop.order(request.params.number)
    const mine = request.user && (request.user.role === 'owner' || order.userId === String(request.user._id))
    // The same answer as for a number that does not exist, so nobody can guess orders.
    if (!mine && !same(String(request.query.key ?? ''), order.key)) throw new ShopError(404, 'This order does not exist.')
    response.json(order)
  })
  routes.patch('/:number', owner, async (request, response) => {
    const order = await shop.setStatus(request.params.number, request.body?.status)
    if (order.status === 'cancelled' && order.payment) {
      try { await payments.refund(order.payment) } catch (error) {
        console.error(error)
        throw new ShopError(502, 'The order is cancelled, but the refund did not go through. Refund it in Stripe.')
      }
    }
    response.json(order)
  })
  return routes
}
