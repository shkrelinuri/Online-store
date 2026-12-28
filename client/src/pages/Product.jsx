import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { SHIPPING, SPEEDS, money } from '../../../shared/shop.js'
import { Buy } from '../components/Buy.jsx'
import { Dialog } from '../components/Dialog.jsx'
import { Nothing } from '../components/Nothing.jsx'
import { arrives } from '../components/OrderBits.jsx'
import { Photo, Picture } from '../components/Picture.jsx'
import { Price, percent } from '../components/Price.jsx'
import { Heart, ProductCard } from '../components/ProductCard.jsx'
import { Reviews } from '../components/Reviews.jsx'
import { Seen } from '../components/Seen.jsx'
import { copyOf, large, views } from '../photos.js'
import { FITS } from '../../../shared/catalog.js'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

/** Pieces for the same person from other categories, one of each. */
function goesWith(product, products) {
  const others = products.filter((item) => item.active && item.slug !== product.slug && item.category !== product.category && (item.who === product.who || item.who === 'Unisex' || product.who === 'Unisex'))
  return others.filter((item, index) => others.findIndex(({ category }) => category === item.category) === index)
}

export function Product() {
  const { slug } = useParams()
  const { products, user, see } = useShop()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [copied, setCopied] = useState(false)
  const product = products?.find((item) => item.slug === slug)
  useTitle(product?.name)
  const known = Boolean(product?.active)
  useEffect(() => { if (known) see(slug) }, [known, slug, see])
  if (!products) return <p className="page" role="status">Loading</p>
  if (!product) return <Nothing title="This piece is not here">It may be sold out for good.</Nothing>

  const color = product.colors.find(({ name }) => name === params.get('color')) ?? product.colors[0]
  const pictures = views(product.image)
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied(true) } catch { /* the browser said no */ } }
  const others = goesWith(product, products)
  return (
    <>
      <nav className="crumbs" aria-label="Where you are"><Link to="/">Home</Link><span>/</span>{product.who !== 'Unisex' && <><Link to={`/shop?who=${product.who}`}>{product.who}</Link><span>/</span></>}<Link to={`/shop?part=${product.category}`}>{product.category}</Link></nav>
      <section className="page product">
        <div className="gallery">
          <button type="button" className="frame" aria-label="Open the photo large" disabled={!pictures.length} onClick={() => setZoom(true)}>
            <Picture item={view ? { ...product, image: pictures[view] } : product} spare={product.image} alt={product.name} eager />
            {product.image && color !== product.colors[0] ? <span className="label">The photo shows {product.colors[0].name}</span> : product.was ? <span className="label sale">{percent(product)}</span> : null}
          </button>
          {pictures.length > 1 && <div className="thumbs-row">{pictures.map((image, index) => <button key={image} type="button" className="frame" aria-pressed={view === index} aria-label={`Photo ${index + 1} of ${pictures.length}`} onClick={() => setView(index)}><Photo className="photo" from={[copyOf(image), image, copyOf(product.image)]} alt="" /></button>)}</div>}
        </div>
        <div className="product-text">
          {!product.active && <p className="notice">Hidden. Only you can see this page.</p>}
          <p className="kicker">{product.label && `${product.label} / `}{product.category}</p>
          <div className="product-name"><h1>{product.name}</h1><Heart slug={slug} name={product.name} /></div>
          <p className="price"><Price product={product} /></p>
          <p className="lead">{product.description}</p>
          <Buy product={product} color={color} onColor={({ name }) => setParams({ color: name }, { replace: true })} />
          {product.sizes.length > 1 && product.fit && <div className="fit"><span>{FITS[0]}</span><i data-fit={FITS.indexOf(product.fit)} role="img" aria-label={product.fit} /><span>{FITS[2]}</span></div>}
          <p className="arrives">Order now and it arrives {arrives('standard')}, or {arrives('express')} with express.</p>
          <div className="folds">
            {product.details?.length > 0 && <details open><summary>Material and care</summary><ul className="details">{product.details.map((line) => <li key={line}>{line}</li>)}</ul></details>}
            <details><summary>Delivery and returns</summary><p>{money(SHIPPING.price)}, free from {money(SHIPPING.freeFrom)}. Express is {money(SPEEDS.express.price)}. You have 30 days to send it back, unworn, for a full refund.</p></details>
            <details><summary>Questions about this piece?</summary><p><Link to="/contact">Write to us</Link>. We answer within two working days.</p></details>
          </div>
          <div className="row"><button type="button" className="link" onClick={share}>{copied ? 'Link copied' : 'Copy the link'}</button>{user?.role === 'owner' && <Link to={`/owner/${slug}`}>Edit this piece</Link>}</div>
        </div>
      </section>
      {others.length > 0 && <section className="page"><h2>Complete <em>the look.</em></h2><ul className="grid">{others.slice(0, 3).map((item) => <ProductCard key={item.slug} product={item} />)}</ul></section>}
      <Reviews product={product} />
      <Seen except={slug} />
      <Dialog open={zoom} onClose={() => setZoom(false)} label={`${product.name}, large photo`} className="photo-window">
        {pictures.length > 0 && <Photo key={view} from={[large(pictures[view]), copyOf(product.image)]} alt={product.name} />}
        {pictures.length > 1 && <div className="row"><button type="button" className="other" onClick={() => setView((view + pictures.length - 1) % pictures.length)}>Previous</button><span>{view + 1} / {pictures.length}</span><button type="button" className="other" onClick={() => setView((view + 1) % pictures.length)}>Next</button></div>}
      </Dialog>
    </>
  )
}
