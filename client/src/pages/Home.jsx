import { Link } from 'react-router-dom'
import { SHIPPING, money } from '../../../shared/shop.js'
import { Garment } from '../components/Garment.jsx'
import { ProductCard } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty']
const RAIL = ['coat', 'cardigan', 'trousers', 'shirt', 'dress', 'overshirt', 'skirt', 'blazer', 'tank']

export function Home() {
  const { products } = useShop()
  useTitle('')
  const sold = (products ?? []).filter(({ active }) => active)
  const rail = RAIL.map((shape) => sold.find(({ garment }) => garment === shape)).filter(Boolean)
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>{products ? `${WORDS[sold.length] ?? sold.length} good ${sold.length === 1 ? 'piece' : 'pieces'}.` : 'Good pieces.'}</h1>
          <div>
            <p>That is the whole shop. Each one goes with the others, so you can get dressed without thinking.</p>
            <Link className="main" to="/shop">See them all</Link>
          </div>
        </div>
        <div className="rail">
          <ul>
            {rail.map((product, index) => {
              const color = product.colors[index % product.colors.length]
              return (
                <li key={product.slug}>
                  <Link to={`/shop/${product.slug}?color=${encodeURIComponent(color.name)}`}>
                    <Garment shape={product.garment} color={color.hex} hanger />
                    <span><b>{product.name}</b> {money(product.price)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
      <section className="page">
        <div className="head"><h2>For cold mornings</h2><Link to="/shop">All pieces</Link></div>
        <ul className="grid four">{['long-wool-coat', 'ribbed-cardigan', 'merino-scarf', 'rib-beanie'].map((slug) => sold.find((product) => product.slug === slug)).filter(Boolean).map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
      </section>
      <section className="page facts">
        <div><h2>Free delivery from {money(SHIPPING.freeFrom)}</h2><p>Below that it is {money(SHIPPING.price)}, wherever we ship.</p></div>
        <div><h2>30 days to send it back</h2><p>Try it on at home. If it doesn't fit, return it for a full refund.</p></div>
        <div><h2>Real stock, by size</h2><p>You see how many are left in your colour and size before you order.</p></div>
      </section>
    </>
  )
}
