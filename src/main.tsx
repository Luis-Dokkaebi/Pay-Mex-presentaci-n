import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './styles/base.css'
import './styles/components.css'
import './styles/slides.css'
import './styles/investor.css'
import './styles/pitch.css'
import './styles/print.css'
import { PresentationShell } from './components/PresentationShell'
import { StoreProvider } from './state/store'

const root = document.getElementById('root')
if (!root) throw new Error('Falta el contenedor #root')

createRoot(root).render(
  <StrictMode>
    <StoreProvider>
      <PresentationShell />
    </StoreProvider>
  </StrictMode>,
)
