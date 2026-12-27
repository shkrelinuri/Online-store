import { Suspense, lazy, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { SHIPPING, money } from '../../shared/shop.js'
import { DEMO, api } from './api/index.js'
import { Bag } from './components/Bag.jsx'
import { Nothing } from './components/Nothing.jsx'
import { About } from './pages/About.jsx'
import { Account } from './pages/Account.jsx'
import { Checkout } from './pages/Checkout.jsx'
import { Contact } from './pages/Contact.jsx'
import { Help } from './pages/Help.jsx'
import { Home } from './pages/Home.jsx'
import { Journal } from './pages/Journal.jsx'
import { OrderPage } from './pages/OrderPage.jsx'
import { Product } from './pages/Product.jsx'
import { Shop } from './pages/Shop.jsx'
import { SignIn } from './pages/SignIn.jsx'
import { useShop } from './shop-context.jsx'

// Customers never open these, so they load only when needed.
const Owner = lazy(() => import('./pages/Owner.jsx'))
const EditProduct = lazy(() => import('./pages/EditProduct.jsx'))
const Pay = DEMO ? lazy(() => import('./pages/DemoPay.jsx')) : null

function DemoBar() {
  const { user, setUser } = useShop()
  const navigate = useNavigate()
  const inside = useLocation().pathname.startsWith('/owner')
  const swap = async () => { setUser(await api.become(inside ? 'customer' : 'owner')); navigate(inside ? '/' : '/owner') }
  return (
    <div className="demo-bar">
      <p>This is a demo. Nothing is sold and no money moves.</p>
      <div>
        <button type="button" className="link" onClick={swap}>{inside ? 'Back to the shop' : user?.role === 'owner' ? 'Go to the owner side' : 'Try the owner side'}</button>
        <button type="button" className="link" onClick={api.startOver}>Start over</button>
      </div>
    </div>
  )
}

export function App() {
  const { user, bag, setBagOpen, problem, loadProducts } = useShop()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState('')
  useEffect(() => { window.scrollTo(0, 0); setOpen('') }, [pathname])
  const find = (event) => { event.preventDefault(); const text = new FormData(event.currentTarget).get('find').trim(); setOpen(''); navigate(text ? `/shop?find=${encodeURIComponent(text)}` : '/shop') }
  const hide = () => setOpen('')
  return (
    <>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus() }}>Skip to the page</a>
      {DEMO && <DemoBar />}
      <p className="announcement"><span>Free shipping on orders over {money(SHIPPING.freeFrom)}</span> <i>+</i> <span>Easy returns within 30 days</span></p>
      <header className="top">
        <button type="button" className="menu-button" aria-expanded={open === 'menu'} aria-controls="menu" onClick={() => setOpen(open === 'menu' ? '' : 'menu')}><span /><span /><b className="hidden-text">Menu</b></button>
        <Link to="/" className="logo">NORTH / FORM</Link>
        <nav id="menu" className={open === 'menu' ? 'open' : undefined} aria-label="Main" onClick={hide}>
          <Link to="/shop?part=New+arrivals">New in</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          {user?.role === 'owner' && <Link to="/owner">Owner</Link>}
          <Link className="only-phone" to={user ? '/account' : '/sign-in'}>{user ? 'Your account' : 'Log in / Sign up'}</Link>
        </nav>
        <div className="actions">
          <button type="button" className="search-button" aria-label="Search" aria-expanded={open === 'search'} onClick={() => setOpen(open === 'search' ? '' : 'search')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg></button>
          <Link className="only-wide" to={user ? '/account' : '/sign-in'}>{user ? `Hi, ${user.name.split(' ')[0]}` : <>Log in <i>/</i> Sign up</>}</Link>
          <button type="button" className="bag-button" onClick={() => setBagOpen(true)}>Bag <b>{bag.count}</b></button>
        </div>
      </header>
      {open === 'search' && <form className="search-bar" role="search" onSubmit={find}><input autoFocus name="find" type="search" aria-label="Search the shop" placeholder="Search clothing, accessories, colours" /><button type="submit" className="link">Search</button></form>}
      <main id="main" tabIndex={-1}>
        {problem && <div className="page notice" role="alert"><p>{problem}</p><button type="button" className="link" onClick={loadProducts}>Try again</button></div>}
        <Suspense fallback={<p className="page" role="status">Loading</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:slug" element={<Product key={pathname} />} />
            <Route path="/checkout" element={<Checkout />} />
            {Pay && <Route path="/pay/:number" element={<Pay />} />}
            <Route path="/order/:number" element={<OrderPage />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/account" element={<Account />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/help" element={<Help />} />
            <Route path="/owner" element={<Owner />} />
            <Route path="/owner/new" element={<EditProduct key="new" />} />
            <Route path="/owner/:slug" element={<EditProduct key={pathname} />} />
            <Route path="*" element={<Nothing />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot">
        <div><Link to="/" className="logo">NORTH / FORM</Link><p>Clothes with a point of view.<br />A made-up shop, so nothing here is for sale.</p></div>
        <nav aria-label="More">
          <div><h2>Explore</h2><Link to="/shop">Shop all</Link><Link to="/shop?part=New+arrivals">New in</Link><Link to="/journal">Journal</Link><Link to="/about">About</Link></div>
          <div><h2>Help</h2><Link to="/contact">Contact us</Link><Link to="/help">Delivery and returns</Link><Link to="/help">Size guide</Link><Link to={user ? '/account' : '/sign-in'}>My account</Link></div>
          <div><h2>The project</h2><a href="https://shkrelinuri.github.io/portfolio/">Portfolio</a><a href="https://github.com/shkrelinuri/Online-store">Code</a><a href="https://unsplash.com">Photos from Unsplash</a></div>
        </nav>
        <p className="foot-end">Built by <a href="https://shkrelinuri.github.io/portfolio/">Nuri Shkreli</a></p>
      </footer>
      <Bag />
    </>
  )
}
