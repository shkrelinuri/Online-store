import { useShop } from '../shop-context.jsx'
import { ProductCard } from './ProductCard.jsx'

export function Seen({ except }) {
  const { seen, products } = useShop()
  const list = seen.filter((slug) => slug !== except).map((slug) => products?.find((product) => product.slug === slug && product.active)).filter(Boolean)
  return list.length > 1 && <section className="page"><h2>You looked <em>at.</em></h2><ul className="row-list">{list.map((product) => <ProductCard key={product.slug} product={product} />)}</ul></section>
}
