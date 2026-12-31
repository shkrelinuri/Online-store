// Runs the whole server against a real database: MONGO_TEST_URI=mongodb://127.0.0.1:27017/online-store-test npm test
import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, test } from 'node:test'
import mongoose from 'mongoose'
import Stripe from 'stripe'
import { CATALOG } from '../../shared/catalog.js'
import { createShop } from '../../shared/shop.js'
import { createApp } from '../src/app.js'
import { Order } from '../src/models/Order.js'
import { Product } from '../src/models/Product.js'
import { User } from '../src/models/User.js'
import { mongoStore } from '../src/mongo-store.js'
import { stripePayments } from '../src/payments.js'

const uri = process.env.MONGO_TEST_URI
const address = { recipient: 'Ada Test', line1: 'Rruga 1', city: 'Tirana', postalCode: '1001', country: 'Albania' }
const blazer = { slug: 'relaxed-blazer', color: 'Oat', size: 'XS', quantity: 1 }
const config = { secret: 'x'.repeat(32), secureCookies: false, proxies: 0, stripeWebhookSecret: 'whsec_test', siteUrl: 'http://shop.test' }

describe('the server', { skip: !uri && 'set MONGO_TEST_URI to run these' }, () => {
  const real = new Stripe('sk_test_none')
  const [opened, refunds, mails] = [[], [], []]
  // Everything of Stripe is real here except the two calls that go over the network.
  const stripe = { webhooks: real.webhooks, coupons: { create: async ({ amount_off: off }) => ({ id: `off-${off}` }) }, checkout: { sessions: { create: async (options) => { opened.push(options); return { url: 'https://pay.test/1' } } } }, refunds: { create: async ({ payment_intent: id }) => refunds.push(id) } }
  let server
  let base

  before(async () => {
    await mongoose.connect(uri)
    const app = createApp({ config, shop: createShop(mongoStore), payments: stripePayments(config, stripe), sendMail: async (mail) => mails.push(mail), limit: 1000 })
    await new Promise((done) => { server = app.listen(0, done) })
    base = `http://127.0.0.1:${server.address().port}/api`
  })
  beforeEach(async () => {
    await Promise.all([Order.deleteMany(), Product.deleteMany(), User.deleteMany()])
    await Product.insertMany(CATALOG)
    opened.length = 0
    refunds.length = 0
  })
  after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); server.close() })

  /** A browser: keeps its cookie between calls. */
  const visitor = () => {
    let cookie = ''
    return async (method, path, body) => {
      const response = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie }, body: body && JSON.stringify(body) })
      const set = response.headers.getSetCookie()[0]
      if (set) cookie = set.split(';')[0]
      const text = await response.text()
      return { status: response.status, body: text && JSON.parse(text), set }
    }
  }
  const person = async (email, role) => {
    const call = visitor()
    assert.equal((await call('POST', '/account/signup', { name: 'Ada', email, password: 'long enough 1' })).status, 201)
    if (role) await User.updateOne({ email }, { role })
    return call
  }
  const buy = (call, items = [blazer]) => call('POST', '/orders', { items, address, email: 'ada@example.com' })
  const fromStripe = async (type, number, more = {}) => {
    const payload = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: { metadata: { order: number }, payment_status: 'paid', payment_intent: 'pi_1', ...more } } })
    const signature = real.webhooks.generateTestHeaderString({ payload, secret: config.stripeWebhookSecret })
    return fetch(`${base}/stripe`, { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': signature }, body: payload })
  }
  const left = async () => (await Product.findOne({ slug: blazer.slug }).lean()).stock['oat-xs']

  test('an order goes from the bag to paid', async () => {
    const call = await person('ada@example.com')
    const { status, body } = await buy(call)
    assert.equal(status, 201)
    assert.equal(body.url, 'https://pay.test/1')
    assert.equal(opened[0].line_items[0].price_data.unit_amount, 16800)
    assert.equal(await left(), 1)
    assert.equal((await fromStripe('checkout.session.completed', body.number)).status, 200)
    const [order] = (await call('GET', '/orders')).body
    assert.equal(order.status, 'paid')
    assert.equal(order.payment, 'pi_1')
  })

  test('a code becomes a coupon, and the rest is charged', async () => {
    const { status } = await visitor()('POST', '/orders', { items: [blazer], address, email: 'ada@example.com', extras: { code: 'WELCOME10', wrap: true, speed: 'express' } })
    assert.equal(status, 201)
    assert.deepEqual(opened[0].discounts, [{ coupon: 'off-1680' }])
    assert.deepEqual(opened[0].line_items.map(({ price_data: { unit_amount: amount } }) => amount), [16800, 500, 1800])
  })

  test('many people at once can not buy more than there is', async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => buy(visitor())))
    assert.deepEqual(results.map(({ status }) => status).sort(), [201, 201, 409, 409, 409, 409, 409, 409])
    assert.equal(await left(), 0)
  })

  test('a payment page that runs out gives the pieces back', async () => {
    const { body } = await buy(visitor())
    await fromStripe('checkout.session.expired', body.number)
    await fromStripe('checkout.session.expired', body.number)
    assert.equal(await left(), 2)
  })

  test('money that arrives too late is sent back', async () => {
    const { body } = await buy(visitor())
    await fromStripe('checkout.session.expired', body.number)
    await fromStripe('checkout.session.completed', body.number)
    assert.deepEqual(refunds, ['pi_1'])
    assert.equal(await left(), 2)
  })

  test('a message that Stripe did not sign is refused', async () => {
    const { body } = await buy(visitor())
    const response = await fetch(`${base}/stripe`, { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': 't=1,v1=00' }, body: JSON.stringify({ type: 'checkout.session.completed', data: { object: { metadata: { order: body.number }, payment_status: 'paid' } } }) })
    assert.equal(response.status, 400)
    assert.equal((await Order.findOne({ number: body.number })).status, 'pending')
  })

  test('nobody becomes the owner by asking for it', async () => {
    const call = visitor()
    await call('POST', '/account/signup', { name: 'Eve', email: 'eve@example.com', password: 'long enough 1', role: 'owner' })
    await call('PATCH', '/account', { name: 'Eve', email: 'owner@example.com', role: 'owner' })
    for (const [method, path] of [['GET', '/orders/all'], ['POST', '/products'], ['PATCH', '/products/relaxed-blazer'], ['PATCH', '/orders/OS-1']]) {
      assert.equal((await call(method, path, method === 'GET' ? undefined : {})).status, 403, path)
      assert.equal((await visitor()(method, path, method === 'GET' ? undefined : {})).status, 401, path)
    }
  })

  test('the owner changes products and orders, and a cancelled order is refunded', async () => {
    const call = await person('owner@example.com', 'owner')
    const { body } = await buy(visitor())
    await fromStripe('checkout.session.completed', body.number)
    assert.equal((await call('PATCH', `/orders/${body.number}`, { status: 'delivered' })).status, 409)
    assert.equal((await call('PATCH', `/orders/${body.number}`, { status: 'packed' })).body.status, 'packed')
    assert.equal((await call('GET', '/orders/all')).body.summary.sales, 16800)
    assert.equal((await call('PATCH', `/orders/${body.number}`, { status: 'cancelled' })).status, 200)
    assert.deepEqual(refunds, ['pi_1'])
    const product = (await call('GET', '/products/relaxed-blazer')).body
    const saved = await call('PATCH', '/products/relaxed-blazer', { price: 30000, sizes: ['XS', 'XXL'], stock: { ...product.stock, 'oat-xs': 9, 'oat-xxl': 4 }, seen: product.stock })
    assert.equal(saved.body.stock['oat-xs'], 9)
    assert.equal(saved.body.stock['oat-xxl'], 4)
    assert.equal('oat-m' in saved.body.stock, false)
    await call('PATCH', '/products/relaxed-blazer', { active: false })
    assert.equal((await visitor()('GET', '/products/relaxed-blazer')).status, 404)
    assert.equal((await call('GET', '/products/relaxed-blazer')).status, 200)
  })

  test('an order opens for its buyer or with its link, and for nobody else', async () => {
    const call = await person('ada@example.com')
    const { body } = await buy(call)
    const { key } = await Order.findOne({ number: body.number })
    assert.equal((await call('GET', `/orders/${body.number}`)).status, 200)
    assert.equal((await visitor()('GET', `/orders/${body.number}?key=${key}`)).status, 200)
    assert.equal((await visitor()('GET', `/orders/${body.number}`)).status, 404)
    assert.equal((await (await person('eve@example.com'))('GET', `/orders/${body.number}?key=wrong`)).status, 404)
  })

  test('accounts: hidden password, one per email, and a new password signs other devices out', async () => {
    const call = await person('ada@example.com')
    const other = visitor()
    const login = await other('POST', '/account/login', { email: 'ADA@example.com', password: 'long enough 1' })
    assert.match(login.set, /HttpOnly/)
    assert.equal(JSON.stringify(login.body).includes('password'), false)
    assert.equal((await visitor()('POST', '/account/signup', { name: 'A', email: 'ada@example.com', password: 'long enough 1' })).status, 409)
    assert.equal((await visitor()('POST', '/account/login', { email: 'ada@example.com', password: { $ne: '' } })).status, 401)
    assert.equal((await visitor()('POST', '/account/signup', { name: 'A', email: 'b@example.com', password: 'short' })).body.fields.password, 'Use 10 to 72 characters.')
    assert.equal((await call('PUT', '/account/password', { current: 'wrong', password: 'long enough 2' })).status, 400)
    assert.equal((await call('PUT', '/account/password', { current: 'long enough 1', password: 'long enough 2' })).status, 204)
    assert.equal((await other('GET', '/account')).body.user, null)
    assert.equal((await call('GET', '/account')).body.user.email, 'ada@example.com')
  })

  test('addresses can be saved, and deleting an account keeps the order without the person', async () => {
    const call = await person('ada@example.com')
    const { body } = await buy(call)
    const saved = (await call('POST', '/account/addresses', address)).body.user.addresses
    assert.equal(saved.length, 1)
    assert.equal((await call('DELETE', `/account/addresses/${saved[0].id}`)).body.user.addresses.length, 0)
    assert.equal((await call('DELETE', '/account', { password: 'long enough 1' })).status, 204)
    assert.equal(await User.countDocuments(), 0)
    assert.equal((await Order.findOne({ number: body.number })).userId, null)
  })

  test('the contact form sends a message and checks it first', async () => {
    assert.equal((await visitor()('POST', '/contact', { name: 'Ada', email: 'nope', message: 'Hi' })).status, 400)
    assert.equal((await visitor()('POST', '/contact', { name: 'Ada', email: 'ada@example.com', message: 'Hi' })).status, 204)
    assert.equal(mails.length, 1)
  })
})
