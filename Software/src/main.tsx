import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { EmergencyProvider } from './context/EmergencyContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EmergencyProvider>
      <App />
    </EmergencyProvider>
  </StrictMode>,
)
