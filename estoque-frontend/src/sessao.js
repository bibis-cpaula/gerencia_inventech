// Sessão do usuário logado: { token, usuario: { id, nome, email, perfil } }.
// Fica guardada no navegador (localStorage) para o login continuar valendo depois de recarregar a página.
import { useEffect, useState } from 'react'

const CHAVE = 'inventech.sessao'
const EVENTO = 'inventech-sessao'

function lerDoNavegador() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE))
  } catch {
    return null
  }
}

let atual = lerDoNavegador()

function avisarMudanca() {
  window.dispatchEvent(new Event(EVENTO))
}

// Entrar ou sair em outra aba também vale para esta
window.addEventListener('storage', (e) => {
  if (e.key === CHAVE) {
    atual = lerDoNavegador()
    avisarMudanca()
  }
})

export function obterSessao() {
  return atual
}

export function salvarSessao(sessao) {
  atual = sessao
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao))
  } catch {
    // Sem acesso ao localStorage, o login vale enquanto a página estiver aberta
  }
  avisarMudanca()
}

export function encerrarSessao() {
  atual = null
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada a limpar
  }
  avisarMudanca()
}

/** Sessão atual. A tela é redesenhada quando alguém entra ou sai. */
export function useSessao() {
  const [sessao, setSessao] = useState(obterSessao)
  useEffect(() => {
    const atualizar = () => setSessao(obterSessao())
    window.addEventListener(EVENTO, atualizar)
    return () => window.removeEventListener(EVENTO, atualizar)
  }, [])
  return sessao
}

/** Só o administrador cadastra pastilhas e gerencia fornecedores e usuários (o backend confere de novo). */
export const ehAdministrador = (usuario) => usuario?.perfil === 'ADMINISTRADOR'
