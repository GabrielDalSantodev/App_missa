// Sobe src/data/seed.json para o Supabase (uma vez). Precisa de um usuário já criado em Authentication.
// Uso (PowerShell): $env:SUPABASE_URL='...'; $env:SUPABASE_ANON_KEY='...'; $env:EMAIL='...'; $env:SENHA='...'; node scripts/importar-acervo.mjs
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'

const { SUPABASE_URL, SUPABASE_ANON_KEY, EMAIL, SENHA } = process.env
if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !EMAIL || !SENHA) throw new Error('Faltam SUPABASE_URL, SUPABASE_ANON_KEY, EMAIL ou SENHA')
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
const { error: e1 } = await sb.auth.signInWithPassword({ email: EMAIL, password: SENHA })
if (e1) throw e1
const { items } = JSON.parse(readFileSync(new URL('../src/data/seed.json', import.meta.url), 'utf8'))
const linhas = items.map(({ id, title, part, kind, fixed = false, euc = false, fim = false, padrao = false, rascunho = false, slides }) => ({ id, title, part, kind, fixed, euc, fim, padrao, rascunho, slides }))
for (let i = 0; i < linhas.length; i += 100) {
  const { error } = await sb.from('musicas').upsert(linhas.slice(i, i + 100))
  if (error) throw error
  console.log(`${Math.min(i + 100, linhas.length)}/${linhas.length}`)
}
