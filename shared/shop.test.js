import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CATALOG, variantId } from './catalog.js'
import { memoryStore } from './memory-store.js'
import { HOLD_MINUTES, createShop, leftOf, priceOrder } from './shop.js'

const address = { recipient: 'Ada Test', line1: 'Rruga 1', city: 'Tirana', postalCode: '1001', country: 'Albania' }
const open = (options) => { const store = memoryStore({ products: CATALOG }); return { store, shop: createShop(store, options) } }
const buy = (shop, items, more) => shop.placeOrder({ items, address, email: 'ada@example.com', ...more })
const blazer = { slug: 'relaxed-blazer', color: 'Oat', size: 'XS', quantity: 1 }
const fails = (work, status, words) => assert.rejects(work, (error) => { assert.equal(error.status, status); assert.match(error.message, words); return true })

test('every colour and size of the first products has a stock count', () => {
  for (const product of CATALOG) for (const color of product.colors) for (const size of product.sizes) assert.ok(Number.isInteger(product.stock[variantId(color.name, size)]), `${product.slug} ${color.name} ${size}`)
})

test('delivery is free from $150', () => {
  assert.deepEqual(priceOrder([{ price: 14999, quantity: 1 }]), { subtotal: 14999, discount: 0, wrapping: 0, shipping: 800, total: 15799 })
  assert.deepEqual(priceOrder([{ price: 7500, quantity: 2 }]), { subtotal: 15000, discount: 0, wrapping: 0, shipping: 0, total: 15000 })
})

test('codes, wrapping and express change the total', () => {
  const lines = [{ price: 10000, quantity: 1 }]
  assert.equal(priceOrder(lines, { code: 'welcome10', wrap: true, speed: 'express' }).total, 10000 - 1000 + 500 + 1800)
  assert.equal(priceOrder(lines, { code: 'COAST15' }).discount, 0)
  assert.equal(priceOrder([{ price: 30000, quantity: 1 }], { code: 'COAST15' }).discount, 4500)
  for (const code of ['nope', 'constructor', '__proto__', { off: 1 }, null]) assert.equal(priceOrder(lines, { code }).discount, 0)
})

test('the order keeps what was added, and drops what is not known', async () => {
  const { shop } = open()
  const order = await buy(shop, [blazer], { extras: { code: 'WELCOME10', wrap: true, note: 'For you', speed: 'teleport', total: 1 } })
  assert.deepEqual([order.code, order.wrap, order.note, order.speed, order.total], ['WELCOME10', true, 'For you', 'standard', 16800 - 1680 + 500])
})

test('an old price has to be higher than the price', async () => {
  const { shop } = open()
  await assert.rejects(shop.addProduct({ ...vest, was: 9000 }), (error) => Boolean(error.fields.was))
  assert.equal((await shop.addProduct({ ...vest, was: 12000 })).was, 12000)
})

test('an order takes stock and keeps the price from the shop', async () => {
  const { shop } = open()
  const order = await buy(shop, [{ ...blazer, quantity: 2, price: 1 }])
  assert.equal(order.total, 33600)
  assert.equal(order.status, 'pending')
  assert.equal(leftOf(await shop.product(blazer.slug), 'Oat', 'XS'), 0)
})

test('two people can not buy the same last piece', async () => {
  const { shop } = open()
  const results = await Promise.allSettled(Array.from({ length: 5 }, () => buy(shop, [blazer])))
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 2)
  assert.equal(leftOf(await shop.product(blazer.slug), 'Oat', 'XS'), 0)
})

test('nothing is taken when one piece is missing', async () => {
  const { shop } = open()
  await fails(buy(shop, [{ slug: 'merino-scarf', color: 'Oat', size: 'One size', quantity: 1 }, { ...blazer, quantity: 3 }]), 409, /Only 2 left/)
  assert.equal(leftOf(await shop.product('merino-scarf'), 'Oat', 'One size'), 14)
  assert.equal(leftOf(await shop.product(blazer.slug), 'Oat', 'XS'), 2)
})

test('the same piece twice in the bag counts together', async () => {
  const { shop } = open()
  await fails(buy(shop, [blazer, { ...blazer, quantity: 2 }]), 409, /Only 2 left/)
  assert.equal((await buy(shop, [blazer, blazer])).lines.length, 1)
})

test('odd numbers and unknown pieces are refused', async () => {
  const { shop } = open()
  for (const quantity of [0, -1, 1.5, '2x', null, 11]) await assert.rejects(buy(shop, [{ ...blazer, quantity }]), { status: 400 })
  await fails(buy(shop, [{ ...blazer, color: 'Pink' }]), 409, /no longer sold/)
  await fails(buy(shop, []), 400, /empty/)
  await assert.rejects(shop.placeOrder({ items: [blazer], address: { ...address, city: '' }, email: 'nope' }), (error) => Boolean(error.fields.email))
})

test('a payment that is reported twice counts once', async () => {
  const { shop } = open()
  const { number } = await buy(shop, [blazer])
  await shop.markPaid(number, 'pi_1')
  const again = await shop.markPaid(number, 'pi_1')
  assert.deepEqual(again.history.map(({ status }) => status), ['pending', 'paid'])
})

test('an unpaid order gives its stock back once', async () => {
  let clock = new Date('2026-12-27T12:00:00Z')
  const { shop } = open({ now: () => clock })
  const { number } = await buy(shop, [blazer])
  assert.equal(await shop.dropExpired(), 0)
  clock = new Date(clock.getTime() + (HOLD_MINUTES + 1) * 60_000)
  assert.equal(await shop.dropExpired(), 1)
  await shop.dropUnpaid(number)
  assert.equal(leftOf(await shop.product(blazer.slug), 'Oat', 'XS'), 2)
  assert.equal((await shop.markPaid(number)).status, 'cancelled')
})

test('an order moves forward one step at a time', async () => {
  const { shop } = open()
  const { number } = await buy(shop, [blazer])
  await fails(shop.setStatus(number, 'shipped'), 409, /can't become/)
  await shop.markPaid(number)
  for (const status of ['packed', 'shipped', 'delivered']) assert.equal((await shop.setStatus(number, status)).status, status)
  await fails(shop.setStatus(number, 'cancelled'), 409, /can't become/)
})

test('cancelling a paid order puts the pieces back', async () => {
  const { shop } = open()
  const { number } = await buy(shop, [blazer])
  await shop.markPaid(number)
  await shop.setStatus(number, 'cancelled')
  assert.equal(leftOf(await shop.product(blazer.slug), 'Oat', 'XS'), 2)
  assert.equal((await shop.summary()).sales, 0)
})

const vest = { name: 'Quilted vest', description: 'Warm.', category: 'Outerwear', image: 'https://example.com/vest.jpg', price: 9900, colors: [{ name: 'Ink', hex: '#23253A' }], sizes: ['M'], stock: { 'ink-m': 3 } }

test('a product the owner adds can be bought', async () => {
  const { shop } = open()
  const { slug } = await shop.addProduct(vest)
  assert.equal((await buy(shop, [{ slug, color: 'Ink', size: 'M', quantity: 1 }])).subtotal, 9900)
  assert.equal((await shop.addProduct(vest)).slug, 'quilted-vest-2')
})

test('wrong product details are explained field by field', async () => {
  const { shop } = open()
  await assert.rejects(shop.addProduct({ ...vest, name: '', price: 1.5, sizes: ['M', 'm'], colors: [{ name: 'Ink', hex: 'red' }] }), (error) => { assert.deepEqual(Object.keys(error.fields), ['name']); return true })
  await assert.rejects(shop.addProduct({ ...vest, price: 1.5, sizes: ['M', 'm'], colors: [{ name: 'Ink', hex: 'red' }] }), (error) => { assert.deepEqual(Object.keys(error.fields), ['price', 'colors', 'sizes']); return true })
})

test('a photo has to be a safe link', async () => {
  const { shop } = open()
  for (const image of ['javascript:alert(1)', 'http://example.com/a.jpg', 'https://example.com/"onerror=x']) await assert.rejects(shop.addProduct({ ...vest, image }), (error) => Boolean(error.fields.image))
  assert.equal((await shop.addProduct({ ...vest, image: 'https://example.com/a.jpg' })).image, 'https://example.com/a.jpg')
  await assert.rejects(shop.addProduct({ ...vest, image: '' }), (error) => Boolean(error.fields.image))
})

test('a sale during an edit is not lost', async () => {
  const { shop } = open()
  const { slug, stock } = await shop.addProduct(vest)
  await buy(shop, [{ slug, color: 'Ink', size: 'M', quantity: 2 }])
  // The owner saw 3 and adds 5 more. One is left after the sale, so 6 is right.
  const saved = await shop.changeProduct(slug, { stock: { 'ink-m': 8 }, seen: stock })
  assert.equal(saved.stock['ink-m'], 6)
})

test('a hidden product can not be opened or bought', async () => {
  const { shop } = open()
  await shop.changeProduct(blazer.slug, { active: false })
  await fails(shop.product(blazer.slug), 404, /no longer sold/)
  await fails(buy(shop, [blazer]), 409, /no longer sold/)
  assert.equal((await shop.products()).length, CATALOG.length - 1)
})
