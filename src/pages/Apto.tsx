// Campo de apartamento: o porteiro digita "a101" e vira "A-101" (letra + número).
export const normalizaApto = (v: string) => {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const letra = /^[A-Z]/.test(raw) ? raw[0] : ''
  const num = raw.slice(letra ? 1 : 0).replace(/\D/g, '').slice(0, 4)
  return letra + (letra && num ? '-' : '') + num
}

export default function Apto({ value, onChange, placeholder = 'Apartamento (ex.: A-101)' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input required placeholder={placeholder} value={value} autoCapitalize="characters" autoComplete="off"
      pattern="[A-Z]-[0-9]{1,4}" title="Uma letra e o número, ex.: A-101" onChange={(e) => onChange(normalizaApto(e.target.value))} />
  )
}
