// Keeps the shop in memory. The live demo saves it in the browser, the tests throw it away.
const copy = (value) => structuredClone(value)

/** `save` is called with all data after every change. */
export function memoryStore({ products = [], orders = [] } = {}, save = () => {}) {
  const data = { products: copy(products), orders: copy(orders) }
  const keep = (value) => { save(data); return copy(value) }
  const find = (slug) => data.products.find((item) => item.slug === slug)
  return {
    products: {
      list: async () => copy(data.products),
      get: async (slug) => copy(find(slug) ?? null),
      insert: async (product) => { data.products.unshift(copy(product)); return keep(product) },
      update: async (slug, changes, variants) => {
        const product = Object.assign(find(slug), copy(changes))
        product.stock = Object.fromEntries(variants.map((variant) => [variant, product.stock[variant] ?? 0]))
        return keep(product)
      },
      take: async (slug, variant, quantity) => {
        const product = find(slug)
        if (!product || !(product.stock[variant] >= quantity)) return false
        product.stock[variant] -= quantity
        keep(null)
        return true
      },
      give: async (slug, variant, quantity) => {
        const product = find(slug)
        // A size that was taken out of the shop has no stock to go back to.
        if (product && variant in product.stock) product.stock[variant] += quantity
        keep(null)
      },
    },
    orders: {
      insert: async (order) => { data.orders.unshift(copy(order)); return keep(order) },
      get: async (number) => copy(data.orders.find((order) => order.number === number) ?? null),
      list: async ({ userId } = {}) => copy(data.orders.filter((order) => userId === undefined || order.userId === userId)),
      move: async (number, from, changes, step) => {
        const order = data.orders.find((item) => item.number === number && from.includes(item.status))
        if (!order) return null
        Object.assign(order, changes)
        order.history.push(step)
        return keep(order)
      },
      expired: async (before) => copy(data.orders.filter((order) => order.status === 'pending' && order.holdUntil < before)),
    },
  }
}
