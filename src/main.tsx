import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Enables JS-only enhancements (scroll reveal) without hiding content when
// scripts are unavailable.
document.documentElement.classList.add('has-js')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
