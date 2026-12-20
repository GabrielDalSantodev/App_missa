import PptxGenJS from 'pptxgenjs'

// Padrão do modelo "missa 10-10": fundo preto, texto branco, negrito, centralizado, 16:9.
const KIND = {
  letra: { font: 'Arial', size: 44 },
  resposta: { font: 'Calibri', size: 60 },
  oracao: { font: 'Calibri', size: 60 },
}
const BOX = { x: 0.65, y: 0.55, w: 12.03, h: 6.3 } // polegadas, igual ao modelo

// Reduz a fonte até o texto caber na caixa (estimativa: largura média de 0.62em em negrito).
export function fitSize(text, base, w = BOX.w, h = BOX.h) {
  for (let s = base; s > 18; s -= 2) {
    const perLine = Math.floor((w * 72) / (s * 0.62))
    const lines = text.split(/\s+/).reduce(
      (acc, word) => {
        const cur = acc[acc.length - 1]
        if ((cur + ' ' + word).trim().length <= perLine) acc[acc.length - 1] = (cur + ' ' + word).trim()
        else acc.push(word)
        return acc
      },
      [''],
    )
    if (lines.length * s * 1.2 <= h * 72) return s
  }
  return 18
}

const DIAS = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO']
const MESES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO']

// pptxgenjs quer `data` (sem o prefixo "data:") para dataURL e `path` para URL/arquivo.
const img = (src) => (src.startsWith('data:') ? { data: src.slice(5) } : { path: src })

export function dataExtenso(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return `${DIAS[dt.getDay()]}, ${d} DE ${MESES[m - 1]} DE ${y}`
}

/**
 * missa = { data: 'YYYY-MM-DD', capa: url|dataURL (logo), cor: 'RRGGBB', subtitulo?: string, encerramento?: url|dataURL,
 *           partes: [{ id, itens: [{ kind, slides: string[] }] }] }
 * Slide vazio ('') vira slide preto (como no modelo, onde o padre fala).
 */
export function montarPptx(missa) {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  const novo = () => {
    const s = pptx.addSlide()
    s.background = { color: '000000' }
    return s
  }
  const branco = () => novo()

  // Capa padrão do modelo: brasão, faixa na cor litúrgica com a data, e a saudação. Só mudam data, cor e logo.
  const cor = missa.cor || '009242'
  const claro = parseInt(cor.slice(0, 2), 16) * 0.3 + parseInt(cor.slice(2, 4), 16) * 0.6 + parseInt(cor.slice(4), 16) * 0.1 > 150
  const capa = novo()
  capa.addImage({ ...img(missa.capa), x: 5.06, y: -0.16, w: 3.15, h: 4.73 })
  capa.addShape('rect', { x: 0, y: 4.39, w: 13.33, h: 0.64, fill: { color: cor }, line: { color: cor } })
  capa.addText(dataExtenso(missa.data), {
    x: 0, y: 4.39, w: 13.33, h: 0.64, align: 'center', valign: 'middle', color: claro ? '000000' : 'FFFFFF', bold: true, fontFace: 'Comic Sans MS', fontSize: 32, margin: 0,
  })
  if (missa.subtitulo) {
    capa.addText(missa.subtitulo.toUpperCase(), { x: 0, y: 5.18, w: 13.33, h: 0.5, align: 'center', color: 'FFFFFF', bold: true, fontFace: 'Arial', fontSize: 24, margin: 0 })
  }
  capa.addText('Sejam todos bem-vindos a Santa Missa.', {
    x: 0, y: 6.39, w: 13.33, h: 0.77, align: 'center', color: 'FFFFFF', fontFace: 'Calisto MT', fontSize: 40,
  })

  for (const parte of missa.partes) {
    if (!parte.itens.length) continue
    branco()
    for (const item of parte.itens) {
      const cfg = KIND[item.kind] || KIND.letra
      for (const texto of item.slides) {
        const s = novo()
        if (!texto) continue
        s.addText(texto, {
          ...BOX, align: 'center', valign: 'middle', color: 'FFFFFF', bold: true,
          fontFace: cfg.font, fontSize: fitSize(texto, cfg.size), fit: 'none', margin: 0,
        })
      }
    }
  }

  if (missa.encerramento) {
    branco()
    novo().addImage({ ...img(missa.encerramento), x: 0, y: 0, w: 13.33, h: 7.5, sizing: { type: 'contain', w: 13.33, h: 7.5 } })
  }
  return pptx
}

export const baixarPptx = (missa, nome) => montarPptx(missa).writeFile({ fileName: nome })
