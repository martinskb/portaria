import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from './lib/toast'
import './index.css'

const root = createRoot(document.getElementById('root')!)

// Sem as variáveis do Supabase no build, o app quebraria em branco; avisa em vez disso.
if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  root.render(<p className="centro">Configuração ausente: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de build e publique de novo.</p>)
} else {
  Promise.all([import('./lib/auth'), import('./App')]).then(([{ AuthProvider }, { default: App }]) =>
    root.render(
      <StrictMode>
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </StrictMode>,
    ))
}
