// Tamanho da letra escolhido pela pessoa, guardado neste aparelho. Tudo no app é em rem, então cresce junto.
export const TAMANHOS = [['Normal', 18], ['Grande', 21], ['Muito grande', 24]] as const
const CHAVE = 'portaria-letra'
export const letraAtual = () => Number(localStorage.getItem(CHAVE)) || 18
export function usarLetra(px: number) {
  localStorage.setItem(CHAVE, String(px))
  document.documentElement.style.setProperty('--letra', `${px}px`)
  document.documentElement.classList.toggle('letra-max', px >= 24)
}
