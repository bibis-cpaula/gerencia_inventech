/** Card com um número em destaque, usado no topo das telas (ex.: total de alertas). */
export default function Indicador({ rotulo, valor, alerta = false }) {
  return (
    <div className={`cartao indicador ${alerta ? 'indicador-alerta' : ''}`}>
      <span>{rotulo}</span>
      <strong>{valor ?? '—'}</strong>
    </div>
  )
}
