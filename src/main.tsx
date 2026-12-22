import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// data-hydrate: the server sent this page's finished HTML, so React takes it over in place
if (root.hasAttribute('data-hydrate')) hydrateRoot(root, app)
else createRoot(root).render(app)

// the CSS entrance (html[data-server] in index.css) belongs to the first page only
setTimeout(() => document.documentElement.removeAttribute('data-server'), 2500)
