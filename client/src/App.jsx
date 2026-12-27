import { Suspense, lazy, useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { DEMO, api } from './api/index.js'
import { Bag } from './components/Bag.jsx'
import { Nothing } from './components/Nothing.jsx'
import { Account } from './pages/Account.jsx'
import { Checkout } from './pages/Checkout.jsx'
import { Help } from './pages/Help.jsx'
import { Home } from './pages/Home.jsx'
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
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus() }}>Skip to the page</a>
      {DEMO && <DemoBar />}
      <header className="top">
        <Link to="/" className="logo">North / Form</Link>
        <nav aria-label="Main">
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/help">Help</NavLink>
          {user?.role === 'owner' && <NavLink to="/owner">Owner</NavLink>}
          <NavLink to={user ? '/account' : '/sign-in'}>{user ? 'Account' : 'Sign in'}</NavLink>
          <button type="button" onClick={() => setBagOpen(true)}>Bag <b>{bag.count}</b></button>
        </nav>
      </header>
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
            <Route path="/help" element={<Help />} />
            <Route path="/owner" element={<Owner />} />
            <Route path="/owner/new" element={<EditProduct key="new" />} />
            <Route path="/owner/:slug" element={<EditProduct key={pathname} />} />
            <Route path="*" element={<Nothing />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot">
        <p>North / Form is a made-up shop, built by <a href="https://shkrelinuri.github.io/portfolio/">Nuri Shkreli</a>.</p>
        <p><Link to="/help">Delivery, returns and sizes</Link> <a href="https://github.com/shkrelinuri/Online-store">Code</a></p>
      </footer>
      <Bag />
    </>
  )
}
