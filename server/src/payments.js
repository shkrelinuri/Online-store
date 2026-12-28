import Stripe from 'stripe'
import { HOLD_MINUTES } from '../../shared/shop.js'

const usd = (name, amount, extra) => ({ quantity: 1, price_data: { currency: 'usd', unit_amount: amount, product_data: { name } }, ...extra })

/** Stripe's own payment page, so card numbers never reach this server. Undefined when it is not set up. */
export function stripePayments({ stripeKey, stripeWebhookSecret, siteUrl }, stripe = stripeKey && new Stripe(stripeKey)) {
  if (!stripe || !stripeWebhookSecret) return undefined
  return {
    async open(order) {
      const link = `${siteUrl}/order/${order.number}?key=${order.key}`
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: order.email,
        line_items: [
          ...order.lines.map((line) => usd(`${line.name} (${line.color}, ${line.size})`, line.price, { quantity: line.quantity })),
          ...(order.wrapping ? [usd('Gift wrap', order.wrapping)] : []),
          ...(order.shipping ? [usd('Delivery', order.shipping)] : []),
        ],
        // Stripe has no negative lines, so a discount is a coupon that works once.
        ...(order.discount && { discounts: [{ coupon: (await stripe.coupons.create({ amount_off: order.discount, currency: 'usd', duration: 'once', max_redemptions: 1, name: order.code }, { idempotencyKey: `coupon-${order.number}` })).id }] }),
        client_reference_id: order.number,
        metadata: { order: order.number },
        // Stripe needs at least 30 minutes. A minute more, because its clock and ours differ.
        expires_at: Math.floor(Date.parse(order.createdAt) / 1000) + (HOLD_MINUTES + 1) * 60,
        success_url: link,
        cancel_url: `${siteUrl}/checkout`,
      }, { idempotencyKey: order.number })
      return session.url
    },
    /** Reads a message from Stripe. Throws when it was not signed by Stripe. */
    read(body, signature) {
      const { type, data } = stripe.webhooks.constructEvent(body, signature, stripeWebhookSecret)
      const { metadata, payment_intent: payment, payment_status: status } = data.object
      const number = metadata?.order
      if (!number) return {}
      if (type === 'checkout.session.expired' || type === 'checkout.session.async_payment_failed') return { number, dropped: true }
      if (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') return { number, paid: status === 'paid', payment: String(payment ?? '') }
      return {}
    },
    refund: (payment) => stripe.refunds.create({ payment_intent: payment }, { idempotencyKey: `refund-${payment}` }),
  }
}
