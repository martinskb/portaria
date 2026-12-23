// Troca mensagens técnicas (em inglês) por algo que o porteiro entende e consegue resolver.
export function explica(msg?: string) {
  if (!navigator.onLine || /fetch|network|load failed|timeout/i.test(msg ?? '')) return 'Sem internet. Confira o Wi-Fi e tente de novo.'
  if (/jwt|token|not authenticated/i.test(msg ?? '')) return 'Sua sessão terminou. Saia e entre de novo.'
  return msg || 'Algo deu errado. Tente de novo.'
}
