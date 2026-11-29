import { formatarNumero } from '../util'

/** Situação do estoque: Normal / Estoque baixo */
export function SituacaoBadge({ baixo }) {
  return baixo
    ? <span className="badge badge-baixo">Estoque baixo</span>
    : <span className="badge badge-normal">Normal</span>
}

/** Tipo da movimentação: Entrada / Saída */
export function TipoBadge({ tipo }) {
  return tipo === 'ENTRADA'
    ? <span className="badge badge-entrada">↑ Entrada</span>
    : <span className="badge badge-saida">↓ Saída</span>
}

const NIVEIS = {
  NORMAL: { classe: 'badge-normal', texto: 'Normal' },
  BAIXO: { classe: 'badge-alerta-baixo', texto: 'Estoque baixo' },
  CRITICO: { classe: 'badge-critico', texto: 'Estoque crítico' },
  ZERADO: { classe: 'badge-zerado', texto: 'Estoque zerado' },
}

/** Alertas: verde (normal), laranja (baixo) e vermelho (crítico e zerado) */
export function NivelBadge({ nivel }) {
  const { classe, texto } = NIVEIS[nivel] ?? NIVEIS.NORMAL
  return <span className={`badge ${classe}`}>{texto}</span>
}

/** Situação de cadastro: Ativo / Inativo */
export function AtivoBadge({ ativo }) {
  return ativo
    ? <span className="badge badge-normal">Ativo</span>
    : <span className="badge badge-inativo">Inativo</span>
}

/** Perfil de acesso: Administrador / Operador */
export function PerfilBadge({ perfil }) {
  return perfil === 'ADMINISTRADOR'
    ? <span className="badge badge-administrador">Administrador</span>
    : <span className="badge badge-operador">Operador</span>
}

/** Quantidade com sinal: +50 / −20 */
export function QuantidadeMovimentada({ tipo, quantidade }) {
  const entrada = tipo === 'ENTRADA'
  return (
    <strong className={entrada ? 'texto-sucesso' : 'texto-perigo'}>
      {entrada ? '+' : '−'}{formatarNumero(quantidade)}
    </strong>
  )
}
