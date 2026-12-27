// The same rules as the server, with the browser's storage instead of a database and nobody else around.
import { CATALOG, variantId } from '../../../shared/catalog.js'
import { memoryStore } from '../../../shared/memory-store.js'
import { ShopError, check, checkAddress, createShop, priceOrder } from '../../../shared/shop.js'

const PLACE = 'north-form-demo-2'
const HOUR = 3_600_000
const HOME = { id: 'home', recipient: 'Sam Demo', line1: 'Example Street 12', city: 'Tirana', postalCode: '1001', country: 'Albania' }
const SAM = { name: 'Sam Demo', email: 'sam@example.com', role: 'customer', addresses: [HOME] }

/** A few days of business, so the owner side has something to show. */
function firstOrders() {
  const people = [['Sam Demo', 'Tirana', 'Albania'], ['Mira Example', 'Vienna', 'Austria'], ['Jon Sample', 'Milan', 'Italy'], ['Lena Test', 'Berlin', 'Germany'], ['Ari Placeholder', 'Athens', 'Greece'], ['Noa Example', 'Lisbon', 'Portugal'], ['Sam Demo', 'Tirana', 'Albania']]
  const bags = [[['cotton-shirt', 0, 2, 1], ['merino-scarf', 0, 0, 1]], [['slip-dress', 0, 1, 1]], [['wide-leg-trouser', 0, 2, 1], ['jersey-tank', 0, 2, 2]], [['leather-tote', 0, 0, 1]], [['knit-cardigan', 0, 1, 1], ['merino-scarf', 0, 0, 1]], [['utility-overshirt', 0, 3, 1]], [['relaxed-blazer', 0, 3, 1]]]
  const states = [['paid'], ['paid'], ['paid', 'packed'], ['paid', 'packed', 'shipped'], ['paid', 'packed', 'shipped', 'delivered'], ['paid', 'cancelled'], ['paid', 'packed', 'shipped', 'delivered']]
  const hours = [2, 7, 26, 52, 98, 121, 240]
  return people.map(([recipient, city, country], index) => {
    const start = Date.now() - hours[index] * HOUR
    const lines = bags[index].map(([slug, color, size, quantity]) => {
      const product = CATALOG.find((item) => item.slug === slug)
      return { slug, variant: variantId(product.colors[color].name, product.sizes[size]), name: product.name, garment: product.garment, image: product.image, color: product.colors[color].name, hex: product.colors[color].hex, size: product.sizes[size], price: product.price, quantity }
    })
    const history = ['pending', ...states[index]].map((status, step) => ({ status, at: new Date(start + step * Math.min(9, hours[index] / 6) * HOUR).toISOString() }))
    return {
      number: `NF-DEMO${String(1000 + index * 37)}`, key: 'demo', userId: recipient === 'Sam Demo' ? 'demo' : null, email: `${recipient.split(' ')[0].toLowerCase()}@example.com`,
      address: { recipient, line1: `Example Street ${index + 3}`, city, postalCode: String(1001 + index), country }, lines, ...priceOrder(lines), status: states[index].at(-1), history, payment: 'demo', createdAt: history[0].at, holdUntil: history[0].at,
    }
  })
}

const load = () => { try { return JSON.parse(window.localStorage.getItem(PLACE)) } catch { return null } }
const keep = (part) => { state = { ...state, ...part }; try { window.localStorage.setItem(PLACE, JSON.stringify(state)) } catch { /* Without storage the demo starts over on every visit. */ } }
let state = load() ?? { products: CATALOG, orders: firstOrders(), user: SAM }
const shop = createShop(memoryStore(state, ({ products, orders }) => keep({ products, orders })))
await shop.dropExpired()

const signedIn = () => { if (!state.user) throw new ShopError(401, 'Sign in first.'); return state.user }
const owner = () => { if (signedIn().role !== 'owner') throw new ShopError(403, 'Only the owner of the shop can do this.') }
const setUser = (user) => { keep({ user }); return user }
const notHere = () => { throw new ShopError(400, 'The demo has no passwords, so there is nothing to change here.') }

export const api = {
  me: async () => state.user,
  signUp: notHere,
  signIn: notHere,
  signOut: async () => setUser(null),
  /** The demo has no passwords. A visitor just picks a side. */
  become: async (role) => setUser({ ...SAM, ...state.user, role }),
  saveProfile: async (input) => setUser({ ...signedIn(), ...check(input, { name: { label: 'your name', max: 80 }, email: { label: 'your email', email: true } }) }),
  changePassword: notHere,
  addAddress: async (input) => setUser({ ...signedIn(), addresses: [...state.user.addresses, { ...checkAddress(input), id: crypto.randomUUID() }] }),
  removeAddress: async (id) => setUser({ ...signedIn(), addresses: state.user.addresses.filter((address) => address.id !== id) }),
  deleteAccount: notHere,

  products: () => shop.products({ all: state.user?.role === 'owner' }),
  addProduct: async (input) => { owner(); return shop.addProduct(input) },
  changeProduct: async (slug, input) => { owner(); return shop.changeProduct(slug, input) },

  placeOrder: async (input) => {
    const { number } = await shop.placeOrder({ ...input, userId: state.user ? 'demo' : null })
    return { number, page: `/pay/${number}` }
  },
  pay: (number) => shop.markPaid(number, 'demo'),
  leave: (number) => shop.dropUnpaid(number),
  order: (number) => shop.order(number),
  orders: async () => { signedIn(); return shop.orders({ userId: 'demo' }) },
  allOrders: async () => { owner(); return { orders: await shop.orders(), summary: await shop.summary() } },
  setStatus: async (number, status) => { owner(); return shop.setStatus(number, status) },

  contact: async (input) => { check(input, { name: { label: 'your name', max: 80 }, email: { label: 'your email', email: true }, message: { label: 'the message', max: 4000 } }) },
  startOver: () => { try { window.localStorage.removeItem(PLACE); window.localStorage.removeItem('north-form-bag-2'); window.localStorage.removeItem('north-form-saved-2') } catch { /* nothing was kept */ } window.location.hash = ''; window.location.reload() },
}
