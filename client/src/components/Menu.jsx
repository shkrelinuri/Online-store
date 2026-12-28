import { Link } from 'react-router-dom'
import { CATEGORIES } from '../../../shared/catalog.js'
import { useShop } from '../shop-context.jsx'
import { Picture } from './Picture.jsx'

const PEOPLE = { Women: ['cotton-trench', 'The short trench', 'Light enough for an evening by the sea.'], Men: ['wool-coat', 'The wool coat', 'For the bike and for dinner.'] }
const wears = (who) => (product) => product.active && [who, 'Unisex'].includes(product.who)

/** The main menu. On a wide screen the lists open under Women and Men. */
export function Menu({ open, onPick }) {
  const { products, user } = useShop()
  const sold = products ?? []
  return (
    <nav id="menu" className={open ? 'open' : undefined} aria-label="Main" onClick={(event) => { if (event.target.closest('a')) { onPick(); document.activeElement?.blur() } }}>
      <Link to="/shop?part=New+arrivals">New in</Link>
      {Object.entries(PEOPLE).map(([who, [slug, title, text]]) => {
        const piece = sold.find((product) => product.slug === slug)
        const mine = sold.filter(wears(who))
        return (
          <div key={who} className="drop">
            <Link to={`/shop?who=${who}`}>{who}</Link>
            <div className="drop-panel">
              <div><h2>Clothes and more</h2><Link to={`/shop?who=${who}`}>Everything for {who.toLowerCase()}</Link>{CATEGORIES.filter((category) => mine.some((product) => product.category === category)).map((category) => <Link key={category} to={`/shop?who=${who}&part=${category}`}>{category}</Link>)}</div>
              <div><h2>Good places to start</h2><Link to={`/shop?who=${who}&part=New+arrivals`}>New arrivals</Link><Link to={`/shop?who=${who}&sale=1`}>On sale</Link><Link to={`/shop?who=${who}&max=80`}>Under $80</Link><Link to="/lookbook">Lookbook</Link></div>
              {piece && <Link className="drop-photo" to={`/shop/${slug}`}><span className="frame"><Picture item={piece} /></span><span><b>{title}</b>{text}</span></Link>}
            </div>
          </div>
        )
      })}
      <Link to="/shop?part=Shoes">Shoes</Link>
      <Link to="/shop?part=Accessories">Accessories</Link>
      <Link className="sale-link" to="/shop?sale=1">Sale</Link>
      <Link to="/lookbook">Lookbook</Link>
      {user?.role === 'owner' && <Link to="/owner">Owner</Link>}
      <Link className="only-phone" to="/journal">Journal</Link>
      <Link className="only-phone" to="/contact">Contact</Link>
      <Link className="only-phone" to={user ? '/account' : '/sign-in'}>{user ? 'Your account' : 'Log in / Sign up'}</Link>
    </nav>
  )
}
