// Extrai título e letra de uma página de letra de música, sem IA.
// Usado pela Edge Function e pelos testes (Node). Sem dependências.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decodificar = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)

const limpar = (html) =>
  decodificar(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n')

const SUFIXO = /\s*[-|–·]\s*(letras?\.mus\.br|cifra ?club|vagalume|musixmatch|letra\.?com|genius).*$/i

export function extrairTitulo(html) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i)?.[1]
  const t = og ?? html.match(/<title[^>]*>([^<]+)/i)?.[1] ?? html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''
  return decodificar(t).replace(SUFIXO, '').replace(/^letra de\s+/i, '').replace(/\s+/g, ' ').trim()
}

// Estrofes = <p> com várias linhas (<br>) dentro do bloco de letra; senão, qualquer <p> assim na página.
export function extrairLetraHtml(html) {
  html = html.replace(/<(script|style|nav|header|footer)[\s\S]*?<\/\1>/gi, '')
  const bloco = html.match(/<(div|article|section|pre)[^>]+class=["'][^"']*(?:lyric|letra|cnt-letra|songtext)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i)
  const escopo = bloco ? bloco[2] : html
  let estrofes = [...escopo.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => limpar(m[1]))
  if (!estrofes.length && bloco) estrofes = limpar(bloco[2]).split(/\n{2,}/) // <pre> ou texto puro
  estrofes = estrofes.filter((e) => e.split('\n').length >= 2 || bloco)
  const letra = estrofes.join('\n\n').trim()
  return { titulo: extrairTitulo(html), letra }
}
