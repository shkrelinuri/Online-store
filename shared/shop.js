// The rules of the shop: prices, stock and what can happen to an order.
// The server runs this with MongoDB behind it, the live demo with the browser's storage.
import { CATEGORIES, FITS, GARMENTS, PEOPLE, variantId } from './catalog.js'

export const SHIPPING = { price: 800, freeFrom: 15000 }
/** Express is never free. `days` are working days. */
export const SPEEDS = { standard: { name: 'Standard', days: [2, 5] }, express: { name: 'Express', price: 1800, days: [1, 2] } }
export const WRAP = 500
/** Discount codes: `off` is a part of the pieces, `from` the smallest order. */
export const CODES = { WELCOME10: { off: 0.1, from: 0 }, COAST15: { off: 0.15, from: 30000 } }
export const MOST_PER_LINE = 10
/** An unpaid order holds its stock for this long. */
export const HOLD_MINUTES = 30

/** What the owner can do with an order in each state. */
export const NEXT = { pending: [], paid: ['packed', 'cancelled'], packed: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] }
export const COUNTRIES = ['Albania', 'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Czechia', 'Denmark', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Kosovo', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway', 'Poland', 'Portugal', 'Romania', 'Serbia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom', 'United States']

/** A problem the person can do something about. `fields` says which input is wrong. */
export class ShopError extends Error {
  constructor(status, message, fields) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export const money = (cents) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0 })}`
export const inStock = (product) => Object.values(product.stock).reduce((sum, left) => sum + left, 0)
export const leftOf = (product, color, size) => product.stock[variantId(color, size)] ?? 0
/** What the customer can add to an order. Anything unknown is dropped. */
export function readExtras(input = {}, subtotal = Infinity) {
  const code = text(input.code).toUpperCase()
  return { code: Object.hasOwn(CODES, code) && subtotal >= CODES[code].from ? code : '', speed: input.speed === 'express' ? 'express' : 'standard', wrap: input.wrap === true, note: input.wrap === true ? text(input.note).slice(0, 200) : '' }
}
export const priceOrder = (lines, input) => {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  if (!subtotal) return { subtotal, discount: 0, wrapping: 0, shipping: 0, total: 0 }
  const { code, speed, wrap } = readExtras(input, subtotal)
  const discount = code ? Math.round(subtotal * CODES[code].off) : 0
  const shipping = SPEEDS[speed].price ?? (subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.price)
  const wrapping = wrap ? WRAP : 0
  return { subtotal, discount, wrapping, shipping, total: subtotal - discount + wrapping + shipping }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (value) => EMAIL.test(text(value)) && text(value).length <= 200

/** Cleans a set of inputs, or throws with a message for each wrong one. */
export function check(input, rules) {
  const [clean, fields] = [{}, {}]
  for (const [name, { label, max = 200, optional, email }] of Object.entries(rules)) {
    const value = text(input?.[name])
    if (!value && !optional) fields[name] = `Fill in ${label}.`
    else if (value.length > max) fields[name] = `Use at most ${max} characters.`
    else if (value && email && !isEmail(value)) fields[name] = 'This is not a full email address.'
    clean[name] = email ? value.toLowerCase() : value
  }
  if (Object.keys(fields).length) throw new ShopError(400, 'Some fields need another look.', fields)
  return clean
}

export function checkAddress(input) {
  const address = check(input, {
    recipient: { label: 'the name', max: 80 }, line1: { label: 'the street and number', max: 120 },
    city: { label: 'the city', max: 80 }, postalCode: { label: 'the postal code', max: 20 }, country: { label: 'the country', max: 60 },
  })
  if (!COUNTRIES.includes(address.country)) throw new ShopError(400, 'Some fields need another look.', { country: 'We do not ship there yet.' })
  return address
}

/** Turns what the owner typed into a product. Anything else in the input is dropped. */
export function checkProduct(input) {
  const clean = check(input, { name: { label: 'the name', max: 80 }, description: { label: 'the description', max: 600 }, category: { label: 'the category' }, garment: { label: 'the shape' }, image: { label: 'the photo', max: 500, optional: true }, label: { label: 'the label', max: 20, optional: true } })
  const fields = {}
  if (!CATEGORIES.includes(clean.category)) fields.category = 'Choose a category from the list.'
  if (!GARMENTS.includes(clean.garment)) fields.garment = 'Choose a shape from the list.'
  if (clean.image && !/^https:\/\/[^\s"'<>]+$/.test(clean.image)) fields.image = 'Use a link that starts with https://.'
  const price = input.price
  if (!Number.isInteger(price) || price < 100 || price > 1_000_000) fields.price = 'Use a price between $1 and $10,000.'
  const who = PEOPLE.includes(input.who) ? input.who : 'Unisex'
  const fit = FITS.includes(input.fit) ? input.fit : 'True to size'
  const was = Number(input.was) || 0
  if (was && (!Number.isInteger(was) || was <= price || was > 1_000_000)) fields.was = 'The old price has to be higher than the price now. Leave it empty when there is no sale.'
  const colors = (Array.isArray(input.colors) ? input.colors : []).map((color) => ({ name: text(color?.name), hex: text(color?.hex).toLowerCase() }))
  const sizes = (Array.isArray(input.sizes) ? input.sizes : []).map(text).filter(Boolean)
  const twice = (list) => new Set(list.map((value) => variantId(value, ''))).size !== list.length
  if (!colors.length || colors.length > 8 || colors.some((color) => !variantId(color.name, '') || color.name.length > 30 || !/^#[0-9a-f]{6}$/.test(color.hex)) || twice(colors.map((color) => color.name))) fields.colors = 'Add 1 to 8 colours, each with its own name.'
  if (!sizes.length || sizes.length > 12 || sizes.some((size) => !variantId(size, '') || size.length > 12) || twice(sizes)) fields.sizes = 'Add 1 to 12 sizes, each written once.'
  const stock = {}
  for (const color of colors) for (const size of sizes) {
    const id = variantId(color.name, size)
    const left = Number(input.stock?.[id] ?? 0)
    if (!Number.isInteger(left) || left < 0 || left > 9999) fields.stock = 'Stock has to be a whole number from 0 to 9999.'
    stock[id] = left
  }
  if (Object.keys(fields).length) throw new ShopError(400, 'Some fields need another look.', fields)
  const details = (Array.isArray(input.details) ? input.details : []).map(text).filter(Boolean).slice(0, 6).map((line) => line.slice(0, 120))
  return { ...clean, who, fit, price, was, colors, sizes, stock, details, active: input.active !== false }
}

/**
 * `store` keeps the data. Its `take` and `move` must be all-or-nothing, because two people can buy the last one at the same time:
 * products: list(), get(slug), insert(product), update(slug, changes, variants), take(slug, variant, quantity), give(slug, variant, quantity)
 * `variants` are the stock counts to keep. Missing ones start at 0, others go.
 * orders: insert(order), get(number), list({ userId }), move(number, from, changes), expired(before)
 */
export function createShop(store, { now = () => new Date(), random = () => globalThis.crypto.randomUUID() } = {}) {
  const product = async (slug) => {
    const found = await store.products.get(text(slug))
    if (!found) throw new ShopError(404, 'This piece does not exist.')
    return found
  }
  const order = async (number) => {
    const found = await store.orders.get(text(number))
    if (!found) throw new ShopError(404, 'This order does not exist.')
    return found
  }
  const release = (lines) => Promise.all(lines.map((line) => store.products.give(line.slug, line.variant, line.quantity)))

  /** Prices always come from the shop, never from the browser. */
  async function readBag(items) {
    if (!Array.isArray(items) || !items.length) throw new ShopError(400, 'Your bag is empty.')
    if (items.length > 30) throw new ShopError(400, 'That is too much for one order. Split it in two.')
    const lines = new Map()
    for (const item of items) {
      const found = await store.products.get(text(item?.slug))
      if (!found?.active) throw new ShopError(409, 'A piece in your bag is no longer sold. Remove it to go on.')
      const [color, size] = [found.colors.find(({ name }) => name === item.color), found.sizes.find((name) => name === item.size)]
      if (!color || !size) throw new ShopError(409, `${found.name} is no longer sold in this colour and size. Remove it to go on.`)
      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) throw new ShopError(400, 'The number of pieces is not right.')
      const variant = variantId(color.name, size)
      const key = `${found.slug}/${variant}`
      const line = lines.get(key) ?? { slug: found.slug, variant, name: found.name, garment: found.garment, image: found.image, color: color.name, hex: color.hex, size, price: found.price, quantity: 0 }
      line.quantity += quantity
      if (line.quantity > MOST_PER_LINE) throw new ShopError(400, `You can order at most ${MOST_PER_LINE} of one piece.`)
      lines.set(key, line)
    }
    return [...lines.values()]
  }

  const change = async (number, from, status, extra = {}) => {
    const at = now().toISOString()
    return store.orders.move(number, from, { status, ...extra }, { status, at })
  }

  return {
    async products({ all = false } = {}) { return (await store.products.list()).filter((item) => all || item.active) },
    async product(slug, { all = false } = {}) {
      const found = await product(slug)
      if (!found.active && !all) throw new ShopError(404, 'This piece is no longer sold.')
      return found
    },
    async addProduct(input) {
      const clean = checkProduct(input)
      const base = variantId(clean.name, '') || 'piece'
      let slug = base
      for (let count = 2; await store.products.get(slug); count += 1) slug = `${base}-${count}`
      return store.products.insert({ ...clean, slug, createdAt: now().toISOString() })
    },
    async changeProduct(slug, input) {
      const old = await product(slug)
      const { stock, ...clean } = checkProduct({ ...old, ...input })
      // Someone can buy a piece while the owner is typing, so stock is changed by the difference from what the owner saw.
      const seen = input.seen ?? old.stock
      await store.products.update(old.slug, clean, Object.keys(stock))
      for (const [variant, left] of Object.entries(stock)) {
        const more = left - (variant in old.stock ? seen[variant] ?? old.stock[variant] : 0)
        if (more > 0) await store.products.give(old.slug, variant, more)
        if (more < 0 && !(await store.products.take(old.slug, variant, -more))) await store.products.take(old.slug, variant, (await product(slug)).stock[variant])
      }
      return product(slug)
    },

    /** Checks the bag, takes the pieces out of stock and writes the order. Everything is put back if one is missing. */
    async placeOrder({ items, address, email, extras, userId = null }) {
      const contact = check({ email }, { email: { label: 'your email', email: true } })
      const place = checkAddress(address)
      const lines = await readBag(items)
      const added = readExtras(extras, priceOrder(lines).subtotal)
      const taken = []
      for (const line of lines) {
        if (await store.products.take(line.slug, line.variant, line.quantity)) { taken.push(line); continue }
        await release(taken)
        const left = (await store.products.get(line.slug))?.stock[line.variant] ?? 0
        throw new ShopError(409, left ? `Only ${left} left of ${line.name} in ${line.color}, ${line.size}. Change the number to go on.` : `${line.name} in ${line.color}, ${line.size} just sold out. Remove it to go on.`)
      }
      const at = now()
      try {
        return await store.orders.insert({
          number: `BR-${random().replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`, key: random(), userId, email: contact.email, address: place, lines,
          ...added, ...priceOrder(lines, added), status: 'pending', history: [{ status: 'pending', at: at.toISOString() }], createdAt: at.toISOString(), holdUntil: new Date(at.getTime() + HOLD_MINUTES * 60_000).toISOString(),
        })
      } catch (error) { await release(lines); throw error }
    },
    /** Safe to call twice, because payment companies repeat their messages. */
    async markPaid(number, payment = '') {
      const moved = await change(number, ['pending'], 'paid', { payment })
      return moved ?? order(number)
    },
    /** For a payment that failed, was left or ran out of time. */
    async dropUnpaid(number) {
      const moved = await change(number, ['pending'], 'cancelled')
      if (moved) await release(moved.lines)
      return moved ?? order(number)
    },
    async dropExpired() {
      const late = await store.orders.expired(now().toISOString())
      for (const { number } of late) await this.dropUnpaid(number)
      return late.length
    },
    async setStatus(number, status) {
      const found = await order(number)
      if (!NEXT[found.status].includes(status)) throw new ShopError(409, `An order that is ${found.status} can't become ${status}.`)
      const moved = await change(number, [found.status], status)
      if (!moved) throw new ShopError(409, 'Someone else just changed this order. Reload to see it.')
      if (status === 'cancelled') await release(moved.lines)
      return moved
    },
    order,
    async orders({ userId } = {}) { return store.orders.list({ userId }) },
    /** Numbers for the owner. Cancelled and unpaid orders are not sales. */
    async summary() {
      const [products, orders] = [await store.products.list(), await store.orders.list({})]
      const sold = orders.filter(({ status }) => !['pending', 'cancelled'].includes(status))
      const pieces = new Map()
      for (const { lines } of sold) for (const line of lines) pieces.set(line.slug, (pieces.get(line.slug) ?? 0) + line.quantity)
      const [best] = [...pieces].sort((a, b) => b[1] - a[1])
      return {
        sales: sold.reduce((sum, { total }) => sum + total, 0), orders: sold.length, toSend: sold.filter(({ status }) => ['paid', 'packed'].includes(status)).length,
        soldOut: products.filter((item) => item.active).flatMap((item) => Object.values(item.stock).filter((left) => !left)).length,
        best: best && { name: products.find(({ slug }) => slug === best[0])?.name ?? best[0], quantity: best[1] },
      }
    },
  }
}
