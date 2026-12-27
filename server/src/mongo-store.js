import { Order } from './models/Order.js'
import { Product } from './models/Product.js'

const plain = '-_id'

/** The same functions as shared/memory-store.js, kept in MongoDB. Each change is one atomic update. */
export const mongoStore = {
  products: {
    list: () => Product.find().select(plain).sort({ createdAt: -1, _id: 1 }).lean(),
    get: (slug) => Product.findOne({ slug: String(slug) }).select(plain).lean(),
    insert: async (product) => { await Product.create(product); return product },
    update: async (slug, changes, variants) => {
      const { stock } = await Product.findOne({ slug }).select('stock').lean()
      const set = { ...changes }
      for (const variant of variants) if (!(variant in stock)) set[`stock.${variant}`] = 0
      const gone = Object.keys(stock).filter((variant) => !variants.includes(variant))
      await Product.updateOne({ slug }, { $set: set, ...(gone.length && { $unset: Object.fromEntries(gone.map((variant) => [`stock.${variant}`, 1])) }) })
    },
    take: async (slug, variant, quantity) => {
      const path = `stock.${variant}`
      const { modifiedCount } = await Product.updateOne({ slug, [path]: { $gte: quantity } }, { $inc: { [path]: -quantity } })
      return modifiedCount === 1
    },
    // A size that was taken out of the shop has no stock to go back to.
    give: async (slug, variant, quantity) => { const path = `stock.${variant}`; await Product.updateOne({ slug, [path]: { $exists: true } }, { $inc: { [path]: quantity } }) },
  },
  orders: {
    insert: async (order) => { await Order.create(order); return order },
    get: (number) => Order.findOne({ number: String(number) }).select(plain).lean(),
    list: ({ userId } = {}) => Order.find(userId === undefined ? {} : { userId }).select(plain).sort({ createdAt: -1 }).limit(500).lean(),
    move: async (number, from, changes, step) => {
      const moved = await Order.findOneAndUpdate({ number: String(number), status: { $in: from } }, { $set: changes, $push: { history: step } }, { returnDocument: 'after' }).lean()
      delete moved?._id
      return moved
    },
    expired: (before) => Order.find({ status: 'pending', holdUntil: { $lt: before } }).select('number -_id').limit(100).lean(),
  },
}
