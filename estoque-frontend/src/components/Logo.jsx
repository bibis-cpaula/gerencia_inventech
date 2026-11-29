/** Ícone da marca Inventech (prateleiras de estoque). */
export default function Logo({ tamanho = 32 }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" aria-hidden="true" className="logo">
      <rect width="32" height="32" rx="7" fill="var(--cor-primaria)" />
      <rect x="8" y="8" width="16" height="4" rx="1.5" fill="#fff" />
      <rect x="8" y="14" width="16" height="4" rx="1.5" fill="#fff" opacity=".8" />
      <rect x="8" y="20" width="10" height="4" rx="1.5" fill="#fff" opacity=".6" />
    </svg>
  )
}
