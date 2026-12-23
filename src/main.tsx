import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from './lib/toast'
import { letraAtual, usarLetra } from './lib/letra'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource/zilla-slab/latin-700.css'
import './index.css'

usarLetra(letraAtual())

// Mensagens de validação do navegador saem em inglês/genéricas: troca por avisos claros em português.
document.addEventListener('invalid', (e) => {
  const t = e.target as HTMLInputElement
  const v = t.validity
  t.setCustomValidity(v.valueMissing ? 'Preencha este campo' : v.patternMismatch ? (t.title || 'Formato inválido') : v.tooShort ? `Use pelo menos ${t.minLength} caracteres` : '')
}, true)
document.addEventListener('input', (e) => (e.target as HTMLInputElement).setCustomValidity?.(''), true)
// Guarda o convite de instalação do Android/Chrome para usar num botão nosso.
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__instalar = e as never })
// App instalado: trava em pé. No navegador comum o lock é recusado (ignorado).
// Só celular (lado menor < 600px) é travado em pé; tablet gira livre.
if (Math.min(screen.width, screen.height) < 600) (screen.orientation as { lock?: (o: string) => Promise<void> }).lock?.('portrait').catch(() => {})
// Rotação real do aparelho (a janela encolhe com o teclado e não serve para isso).
const girou = () => document.documentElement.toggleAttribute('data-deitado', Math.min(screen.width, screen.height) < 600 && screen.orientation.type.startsWith('landscape'))
screen.orientation.addEventListener('change', girou); girou()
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
