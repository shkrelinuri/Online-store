import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { MOST_PER_LINE, leftOf, money } from '../../../shared/shop.js'
import { Garment } from '../components/Garment.jsx'
import { Nothing } from '../components/Nothing.jsx'
import { Dots, Heart, ProductCard, plateOf } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

export function Product() {
  const { slug } = useParams()
  const { products, addToBag, user } = useShop()
  const [params, setParams] = useSearchParams()
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [asked, setAsked] = useState(false)
  const product = products?.find((item) => item.slug === slug)
  useTitle(product?.name)
  if (!products) return <p className="page" role="status">Loading</p>
  if (!product) return <Nothing title="This piece is not here">It may be sold out for good.</Nothing>

  const color = product.colors.find(({ name }) => name === params.get('color')) ?? product.colors[0]
  const single = product.sizes.length === 1
  const chosen = single ? product.sizes[0] : product.sizes.includes(size) ? size : ''
  const left = chosen ? leftOf(product, color.name, chosen) : 0
  const none = product.sizes.every((name) => !leftOf(product, color.name, name))
  const most = Math.min(left, MOST_PER_LINE)
  const pickColor = ({ name }) => { setParams({ color: name }, { replace: true }); setQuantity(1); if (size && !leftOf(product, name, size)) setSize('') }
  const add = () => {
    if (!chosen) { setAsked(true); return }
    addToBag({ slug, color: color.name, size: chosen, quantity: Math.min(quantity, most), left })
  }
  const others = products.filter((item) => item.active && item.slug !== slug && item.category !== product.category).slice(0, 4)
  return (
    <>
      <section className="page product">
        <div className={plateOf(slug)}><Garment shape={product.garment} color={color.hex} title={`${product.name} in ${color.name}`} /></div>
        <div className="product-text">
          {!product.active && <p className="notice">Hidden. Only you can see this page.</p>}
          <div className="product-name"><h1>{product.name}</h1><Heart slug={slug} name={product.name} /></div>
          <p className="price">{money(product.price)}</p>
          <p className="lead">{product.description}</p>
          <div className="choice"><h2>Colour <span>{color.name}</span></h2><Dots large colors={product.colors} value={color.name} onChange={pickColor} name={product.name} /></div>
          {!single && (
            <div className="choice">
              <h2 id="size">Size <span>{chosen}</span></h2>
              <div className="sizes" role="group" aria-labelledby="size">
                {product.sizes.map((name) => { const there = leftOf(product, color.name, name); return <button key={name} type="button" aria-pressed={chosen === name} disabled={!there} aria-label={there ? name : `${name}, sold out`} onClick={() => { setSize(name); setAsked(false); setQuantity(1) }}>{name}</button> })}
              </div>
              {asked && <p className="wrong" role="alert">Choose a size first.</p>}
            </div>
          )}
          <p className="left" role="status">{none ? `${color.name} is sold out in every size.` : chosen ? (left > 5 ? 'In stock.' : `Only ${left} left in ${color.name}${single ? '' : `, ${chosen}`}.`) : 'Crossed-out sizes are sold out.'}</p>
          <div className="buy">
            {chosen && most > 1 && <div className="stepper"><button type="button" aria-label="One less" disabled={quantity < 2} onClick={() => setQuantity(quantity - 1)}>&minus;</button><b aria-live="polite">{quantity}</b><button type="button" aria-label="One more" disabled={quantity >= most} onClick={() => setQuantity(quantity + 1)}>+</button></div>}
            <button type="button" className="main" disabled={none || !product.active} onClick={add}>{none ? 'Sold out' : 'Add to bag'}</button>
          </div>
          {product.details?.length > 0 && <ul className="details">{product.details.map((line) => <li key={line}>{line}</li>)}</ul>}
          {!single && <Link to="/help">Find your size</Link>}
          {user?.role === 'owner' && <Link to={`/owner/${slug}`}>Edit this piece</Link>}
        </div>
      </section>
      {others.length > 0 && <section className="page"><h2>Goes with</h2><ul className="grid four">{others.map((item) => <ProductCard key={item.slug} product={item} />)}</ul></section>}
    </>
  )
}
