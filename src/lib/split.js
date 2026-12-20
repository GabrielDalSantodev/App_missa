// Quebra a letra de uma música em slides: um por estrofe (linha em branco),
// estrofes longas são divididas por linhas em blocos de até MAX caracteres.
export const MAX = 230

export function dividirLetra(texto, max = MAX) {
  const slides = []
  for (const bloco of texto.replace(/\r/g, '').split(/\n\s*\n/)) {
    const linhas = bloco.split('\n').map((l) => l.trim()).filter(Boolean)
    let atual = ''
    for (const l of linhas) {
      if (atual && (atual + ' ' + l).length > max) {
        slides.push(atual)
        atual = l
      } else atual = atual ? atual + ' ' + l : l
    }
    if (atual) slides.push(atual)
  }
  return slides.map((s) => s.toUpperCase())
}

export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// Já existe no acervo? Compara título ou o começo da letra, sem acento/pontuação.
export function acharDuplicada(acervo, titulo, slides) {
  const t = norm(titulo)
  const l = norm((slides || []).join(' ')).slice(0, 80)
  return acervo.find((m) => (t && norm(m.title) === t) || (l.length > 30 && norm(m.slides.join(' ')).startsWith(l)))
}

// Busca por título ou por qualquer trecho da letra (primeira estrofe, refrão...). Todas as palavras precisam aparecer.
// Título vale mais que letra; devolve até `limite` itens com o slide onde achou.
export function buscarMusicas(acervo, consulta, excluir = [], limite = 8) {
  const palavras = norm(consulta).split(' ').filter(Boolean)
  if (!palavras.length) return []
  const achados = []
  for (const m of acervo) {
    if (excluir.includes(m.id)) continue
    const titulo = norm(m.title)
    const nTitulo = palavras.every((p) => titulo.includes(p))
    const slide = m.slides.find((s) => palavras.every((p) => norm(s).includes(p)))
    if (nTitulo || slide) achados.push({ musica: m, trecho: nTitulo ? '' : slide, nota: nTitulo ? 0 : 1 })
  }
  return achados.sort((a, b) => a.nota - b.nota).slice(0, limite)
}
