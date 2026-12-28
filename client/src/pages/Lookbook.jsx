import { useShop } from '../shop-context.jsx'
import { LOOKS, Look } from '../components/Look.jsx'
import { Picture } from '../components/Picture.jsx'
import { Price } from '../components/Price.jsx'
import { useTitle } from '../use-title.js'

export function Lookbook() {
  const { products, setQuick } = useShop()
  useTitle('Lookbook')
  return (
    <section className="page lookbook">
      <p className="kicker">The lookbook</p>
      <h1>Four ways <em>out the door.</em></h1>
      <p className="lead">Tap a dot to see a piece, or pick it from the list next to the photo.</p>
      {LOOKS.map((look) => (
        <article key={look.name}>
          <Look look={look} />
          <div>
            <h2>{look.name}</h2>
            <p className="lead">{look.text}</p>
            <ul>{look.spots.map(([slug]) => products?.find((product) => product.slug === slug && product.active)).filter(Boolean).map((product) => <li key={product.slug}><button type="button" onClick={() => setQuick(product)}><span className="frame"><Picture item={product} /></span><span><b>{product.name}</b><Price product={product} /></span><span className="choose-word">Choose</span></button></li>)}</ul>
          </div>
        </article>
      ))}
    </section>
  )
}
