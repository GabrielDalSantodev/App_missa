// Deploy: supabase functions deploy buscar-letra
// Entrada: { url }  Saída: { titulo, letra }. O navegador não pode ler outro site (CORS), então a leitura passa por aqui.
import { extrairLetraHtml } from './parse.js'

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json' } })

// shortcut: bloqueia só pelo nome do host (não resolve DNS); suficiente enquanto a função exigir apikey do projeto.
const interno = (h: string) => /^(localhost|.*\.local|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)/.test(h)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  let url: URL
  try { url = new URL((await req.json()).url) } catch { return json({ erro: 'Link inválido.' }, 400) }
  if (!/^https?:$/.test(url.protocol) || interno(url.hostname)) return json({ erro: 'Link não permitido.' }, 400)

  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; PascomMissa/1.0)', 'accept-language': 'pt-BR,pt;q=0.9' }, signal: AbortSignal.timeout(10000) }).catch(() => null)
  if (!r?.ok) return json({ erro: 'Não consegui abrir o site.' }, 502)
  const html = (await r.text()).slice(0, 2_000_000)
  const { titulo, letra } = extrairLetraHtml(html)
  if (letra.length < 30) return json({ erro: 'Não achei a letra nessa página. Cole o texto manualmente.' }, 422)
  return json({ titulo, letra, fonte: url.hostname })
})
