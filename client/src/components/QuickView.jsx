import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../shop-context.jsx'
import { Arrow } from './Arrow.jsx'
import { Buy } from './Buy.jsx'
import { Dialog } from './Dialog.jsx'
import { Picture } from './Picture.jsx'
import { Price } from './Price.jsx'

export function QuickView() {
  const { quick, setQuick } = useShop()
  return <Dialog open={Boolean(quick)} onClose={() => setQuick(null)} label={quick ? `${quick.name}, quick view` : 'Quick view'} className="quick">{quick && <Inside product={quick} onLeave={() => setQuick(null)} />}</Dialog>
}

function Inside({ product, onLeave }) {
  const [color, setColor] = useState(product.colors[0])
  return (
    <>
      <div className="frame"><Picture item={product} color={color.hex} alt={product.name} eager /></div>
      <div className="quick-text">
        <p className="kicker">{product.category}</p>
        <h2>{product.name}</h2>
        <p className="price"><Price product={product} /></p>
        <p>{product.description}</p>
        <Buy product={product} color={color} onColor={setColor} />
        <Link className="text-link" to={`/shop/${product.slug}`} onClick={onLeave}>All details <Arrow /></Link>
      </div>
    </>
  )
}
