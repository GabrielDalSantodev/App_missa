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

// Cifras: acorde = A-G + #/b + (m, M, maj, dim, sus, add...) + número + baixo (/D#). Ex.: C#M, F#m7, B/D#, E/G#, Bsus4.
const ACORDE = /^[A-G][#b]?(?:maj|min|dim|aug|sus|add|M|m)*\d{0,2}(?:\([^)]*\))?(?:\/[A-G][#b]?)?$/
const NEUTRO = /^(?:\||-|–|…|\.+|x\d+|\(?\d+x\)?|\d+)$/i
const soAcordes = (linha) => {
  const t = linha.trim().split(/\s+/).filter(Boolean)
  return t.length > 0 && t.some((x) => ACORDE.test(x)) && t.every((x) => ACORDE.test(x) || NEUTRO.test(x))
}
// Acorde que não pode ser palavra: mais que a nota sozinha (BM, F#m7, C/G). "Em"/"EM" é palavra, fica.
const acordeInequivoco = (t) => ACORDE.test(t) && t.length > 1 && !/^em$/i.test(t)
// Sites de cifra marcam acorde em <b>; some o acorde, fica a letra.
const semAcordesInline = (html) => html.replace(/<(b|strong)[^>]*>\s*([^<]*?)\s*<\/\1>/gi, (m, _t, c) => (ACORDE.test(c.trim()) ? '\u0001' : m)) // \u0001 marca onde havia acorde, para soLetra descartar a linha que sobrar vazia

// Tira o que não é letra: linhas só de acordes, [INTRO]/[Refrão], tablatura, Tom/Intro/Ponte e o rodapé "Informações da música".
function soLetra(texto) {
  const cortado = texto.replace(/informa[çc][õo]es da m[úu]sica[\s\S]*$/i, '').replace(/\n\s*compositor(?:es)?\s*:[\s\S]*$/i, '')
  const linhas = cortado.split('\n').map((l) =>
    ({ orig: l, l: l.replace(/\u0001/g, ' ').split(/\s+/).filter((t) => !acordeInequivoco(t)).join(' ').replace(/\[[^\]]*\]/g, ' ').replace(/[ \t]+/g, ' ').trim() })).filter(({ orig, l }) =>
    !(l === '' && orig.trim() !== '') && !soAcordes(l) && !/^[EADGBe]\|[-0-9|hpb/\\~x ]+$/.test(l) && !/^(tom|intro|ponte|solo|capo|riff)\s*[:\-]/i.test(l)).map(({ l }) => l)
  return linhas.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

// Igual a limpar, mas mantém a linha em branco entre estrofes (blocos <pre>).
const limparComBrancos = (html) =>
  decodificar(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).split('\n').map((l) => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim()

const SUFIXO = /\s*[-|–·]\s*(letras?\.mus\.br|cifra ?club|vagalume|musixmatch|letra\.?com|genius).*$/i

export function extrairTitulo(html) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i)?.[1]
  const t = og ?? html.match(/<title[^>]*>([^<]+)/i)?.[1] ?? html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''
  return decodificar(t).replace(SUFIXO, '').replace(/^letra de\s+/i, '').replace(/\s+/g, ' ').trim()
}

// Estrofes = <p> com várias linhas (<br>) dentro do bloco de letra; senão, qualquer <p> assim na página.
export function extrairLetraHtml(html) {
  html = semAcordesInline(html.replace(/<(script|style|nav|header|footer)[\s\S]*?<\/\1>/gi, ''))
  const bloco = html.match(/<(div|article|section|pre)[^>]+class=["'][^"']*(?:lyric|letra|cnt-letra|songtext)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i)
  const escopo = bloco ? bloco[2] : html
  let estrofes = [...escopo.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => limpar(m[1]))
  if (!estrofes.length && bloco) estrofes = limparComBrancos(bloco[2]).split(/\n{2,}/) // <pre> ou texto puro
  estrofes = estrofes.filter((e) => e.split('\n').length >= 2 || bloco)
  const letra = soLetra(estrofes.join('\n\n'))
  return { titulo: extrairTitulo(html), letra }
}
