import { sb } from './store.js'

// Lê a letra de um site via Edge Function `buscar-letra`. Devolve { titulo, letra, fonte }.
export async function buscarPorLink(url) {
  if (!sb) throw new Error('Buscar por link precisa do Supabase configurado. Cole a letra no campo abaixo.')
  const { data, error } = await sb.functions.invoke('buscar-letra', { body: { url } })
  if (error) {
    const corpo = await error.context?.json?.().catch(() => null)
    throw new Error(corpo?.erro || 'Não consegui ler esse link. Cole a letra manualmente.')
  }
  return data
}
