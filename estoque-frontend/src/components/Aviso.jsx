/** Caixa de mensagem de erro ou de sucesso. */
export default function Aviso({ tipo, texto }) {
  if (!texto) return null
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      {texto}
    </div>
  )
}
