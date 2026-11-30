// Navegação simples baseada no "#" da URL (ex.: #/produtos/3).
// Funciona com o botão Voltar do navegador sem precisar de bibliotecas extras.
import { useEffect, useState } from 'react'

export function navegar(caminho) {
  window.location.hash = caminho
}

export function useRota() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const aoMudar = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  const [caminho, query = ''] = hash.replace(/^#/, '').split('?')
  return {
    partes: (caminho || '/').split('/').filter(Boolean), // "#/produtos/3" → ["produtos", "3"]
    params: new URLSearchParams(query),
  }
}
