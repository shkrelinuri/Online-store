import { Link } from 'react-router-dom'
import { Arrow } from '../components/Arrow.jsx'
import { useTitle } from '../use-title.js'
import { CODES, SHIPPING, SPEEDS, WRAP, money } from '../../../shared/shop.js'
import { LOOKS, Look } from '../components/Look.jsx'
import { Photo, Picture } from '../components/Picture.jsx'
import { ProductCard } from '../components/ProductCard.jsx'
import { own } from '../photos.js'
import { Seen } from '../components/Seen.jsx'
import { useShop } from '../shop-context.jsx'
import { JustIn } from './Shop.jsx'

const HERO = 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w='
export const JOURNAL = 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1200&q=80'
const STRIP = [['New arrivals', '?part=New+arrivals'], ['Clothing', '?part=Clothing'], ['Accessories', '?part=Accessories'], ['On sale', '?sale=1']]
const ROOMS = [['Women', '?who=Women', 'crew-cardigan'], ['Men', '?who=Men', 'wool-coat'], ['Shoes', '?part=Shoes', 'penny-loafers']]
const SERVICES = [['Free delivery', `From ${money(SHIPPING.freeFrom)}. Below that it is ${money(SHIPPING.price)}, or ${money(SPEEDS.express.price)} for express.`], ['30 days to return', 'Try it on at home. If it doesn\'t fit, send it back for a full refund.'], ['Gift wrap', `Paper, ribbon and your own note for ${money(WRAP)}.`], [`${CODES.WELCOME10.off * 100}% off with a code`, 'Type WELCOME10 in your bag.']]

export function Home() {
  const { products } = useShop()
  const sold = (products ?? []).filter(({ active }) => active)
  const sale = sold.filter(({ was }) => was)
  useTitle('')
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Made for every day</p>
          <h1>Things to<br /><em>live in.</em></h1>
          <p>Thoughtful clothes for your everyday. Made with good materials, considered details, and a little room to breathe.</p>
          <Link className="text-link" to="/shop">Explore the collection <Arrow /></Link>
        </div>
        <div className="hero-image">
          <Photo from={[`${HERO}1400`, own('hero')]} srcSet={`${HERO}800 800w, ${HERO}1400 1400w, ${HERO}2000 2000w`} sizes="(max-width: 760px) 100vw, 56vw" alt="A woman in a long checked blazer on a shopping street" fetchPriority="high" />
          <span>Quiet confidence</span>
        </div>
      </section>
      <nav className="strip" aria-label="Categories">{STRIP.map(([name, search]) => <Link key={name} to={`/shop${search}`}>{name} <Arrow /></Link>)}</nav>
      <section className="page rooms">{ROOMS.map(([name, search, slug]) => { const piece = sold.find((product) => product.slug === slug); return <Link key={name} to={`/shop${search}`}><span className="frame">{piece && <Picture item={piece} />}</span><span className="room-name">{name} <Arrow /></span></Link> })}</section>
      <JustIn />
      {sale.length > 0 && <section className="sale-band"><div className="head"><div><p className="kicker">While they last</p><h2>Worth a <em>second look.</em></h2></div><Link className="text-link" to="/shop?sale=1">All on sale <Arrow /></Link></div><ul className="row-list">{sale.map((product) => <ProductCard key={product.slug} product={product} />)}</ul></section>}
      <section className="page look-teaser">
        <Look look={LOOKS[1]} />
        <div><p className="kicker">The lookbook</p><h2>See it <em>worn.</em></h2><p className="lead">Tap a dot on the photo to see the piece and its price.</p><Link className="text-link" to="/lookbook">Open the lookbook <Arrow /></Link></div>
      </section>
      <section className="page services">{SERVICES.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}</section>
      <Seen />
      <section className="editorial">
        <div className="editorial-image"><Photo from={[JOURNAL, own('journal')]} alt="A woman in a red sweater in front of a pale wall" loading="lazy" /></div>
        <div className="editorial-copy">
          <p className="kicker">The journal</p>
          <h2>A slower<br /><em>way to dress.</em></h2>
          <p>Less, but better. How a few pieces can be a whole wardrobe.</p>
          <Link className="text-link" to="/journal">Read the story <Arrow /></Link>
        </div>
      </section>
    </>
  )
}
