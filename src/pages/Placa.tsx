// Plaquinha esmaltada de porta: é assim que o apartamento aparece no app inteiro.
export default function Placa({ apto, grande }: { apto: string; grande?: boolean }) {
  return <span className={`placa${grande ? ' placa-g' : ''}`}><b>{apto}</b></span>
}
