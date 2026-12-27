import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import { DEMO } from './api/index.js'
import { App } from './App.jsx'
import { ShopProvider } from './shop-context.jsx'
import './styles.css'

// A static host has no server to answer /shop/coat, so the demo keeps its pages behind a #.
const Router = DEMO ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <ShopProvider>
        <App />
      </ShopProvider>
    </Router>
  </StrictMode>,
)
