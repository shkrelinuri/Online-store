import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { MOST_PER_LINE, leftOf, priceOrder } from '../../shared/shop.js'
import { api } from './api/index.js'
import { useKept } from './use-kept.js'

const Context = createContext(null)
export const useShop = () => useContext(Context)

const same = (one, two) => one.slug === two.slug && one.color === two.color && one.size === two.size

/** Who is here, what the shop sells and what is in the bag. */
export function ShopProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [products, setProducts] = useState(null)
  const [problem, setProblem] = useState('')
  const [bag, setBag] = useKept('bag', [])
  const [saved, setSaved] = useKept('saved', [])
  const [seen, setSeen] = useKept('seen', [])
  /** The usual sizes of this person, such as { clothes: 'M', waist: '30', shoes: '42' }. */
  const [sizes, setSizes] = useKept('sizes', {})
  const [extras, setExtras] = useKept('extras', {})
  const [quick, setQuick] = useState(null)
  const [bagOpen, setBagOpen] = useState(false)

  const loadProducts = useCallback(async () => {
    try { setProducts(await api.products()); setProblem('') } catch (error) { setProblem(error.message) }
  }, [])
  useEffect(() => { api.me().then(setUser).catch(() => setUser(null)) }, [])
  // The owner also sees hidden pieces, so the list depends on who is signed in.
  useEffect(() => { if (user !== undefined) void loadProducts() }, [user?.role, user === undefined, loadProducts])

  const see = useCallback((slug) => setSeen((now) => [slug, ...now.filter((other) => other !== slug)].slice(0, 9)), [setSeen])

  const value = useMemo(() => {
    const lines = (products ? bag : []).map((item) => {
      const product = products.find(({ slug, active }) => slug === item.slug && active)
      const color = product?.colors.find(({ name }) => name === item.color)
      const sold = color && product.sizes.includes(item.size)
      return { ...item, name: product?.name ?? 'No longer sold', garment: product?.garment, image: product?.image, hex: color?.hex, price: sold ? product.price : 0, left: sold ? leftOf(product, item.color, item.size) : 0 }
    })
    const change = (item, quantity) => setBag((now) => (quantity < 1 ? now.filter((other) => !same(other, item)) : now.map((other) => (same(other, item) ? { ...other, quantity } : other))))
    return {
      user, setUser, products, problem, loadProducts, saved, seen, see, sizes, setSizes, extras, setExtras, quick, setQuick, bagOpen, setBagOpen,
      bag: { lines, count: bag.reduce((sum, { quantity }) => sum + quantity, 0), ...priceOrder(lines, extras), ready: lines.length > 0 && lines.every(({ quantity, left }) => quantity <= left), change, clear: () => { setBag([]); setExtras({}) } },
      addToBag: ({ slug, color, size, quantity, left }) => {
        const item = { slug, color, size }
        setBag((now) => {
          const old = now.find((other) => same(other, item))
          const most = Math.min(left, MOST_PER_LINE)
          return old ? now.map((other) => (other === old ? { ...old, quantity: Math.min(most, old.quantity + quantity) } : other)) : [...now, { ...item, quantity: Math.min(most, quantity) }]
        })
        setQuick(null)
        setBagOpen(true)
      },
      toggleSaved: (slug) => setSaved((now) => (now.includes(slug) ? now.filter((other) => other !== slug) : [...now, slug])),
    }
  }, [user, products, problem, loadProducts, bag, saved, seen, see, sizes, extras, quick, bagOpen, setBag, setSaved, setSizes, setExtras])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
