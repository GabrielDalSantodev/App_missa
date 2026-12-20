import { createClient } from '@supabase/supabase-js'
import seed from '../data/seed.json'

// Sem VITE_SUPABASE_* o app funciona só neste navegador (localStorage) com o acervo do modelo.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb = url && key ? createClient(url, key) : null

export const PARTES = seed.parts
const LS = 'missa.acervo.v1'

// Junta o que o modelo ganhou depois (orações eucarísticas etc.) ao acervo que a pessoa já tinha salvo.
const lerLocal = () => {
  const local = JSON.parse(localStorage.getItem(LS) || 'null')
  if (!local) return seed.items
  const ids = new Set(local.map((m) => m.id))
  return [...local, ...seed.items.filter((m) => !ids.has(m.id) && (m.euc || m.fim || !m.rascunho && m.id.startsWith('adv4-')))]
}
const gravarLocal = (itens) => localStorage.setItem(LS, JSON.stringify(itens))

export async function carregarAcervo() {
  if (!sb) return lerLocal()
  const { data, error } = await sb.from('musicas').select('*').order('title')
  if (error) throw error
  return data.length ? data : seed.items // banco vazio: mostra o modelo (use supabase/seed.sql para popular)
}

export async function salvarMusica(item) {
  if (sb) {
    const { error } = await sb.from('musicas').upsert(item)
    if (error) throw error
  } else gravarLocal([...lerLocal().filter((m) => m.id !== item.id), item])
}

export async function excluirMusica(id) {
  if (sb) {
    const { error } = await sb.from('musicas').delete().eq('id', id)
    if (error) throw error
  } else gravarLocal(lerLocal().filter((m) => m.id !== id))
}

export const novoId = (titulo) =>
  titulo.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) +
  '-' + Math.random().toString(36).slice(2, 6)

// Missa padrão = tudo do modelo, na ordem das partes.
export const selecaoPadrao = () =>
  Object.fromEntries(PARTES.map((p) => [p.id, seed.items.filter((i) => i.padrao && i.part === p.id).map((i) => i.id)]))

export const login = (email, password) => sb.auth.signInWithPassword({ email, password })
export const logout = () => sb.auth.signOut()
