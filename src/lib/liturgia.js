// Calendário litúrgico (rito romano, Brasil) a partir da data: tempo, cor e nome do dia.
// shortcut: solenidades e festas fixas (Natal, Pentecostes à parte) ficam fora; a pessoa troca a cor/texto na tela.
export const CORES = {
  roxo: { nome: 'Roxo', hex: '7030A0' },
  verde: { nome: 'Verde', hex: '009242' },
  branco: { nome: 'Branco', hex: 'F2F2F2' },
  vermelho: { nome: 'Vermelho', hex: 'C00000' },
  rosa: { nome: 'Rosa', hex: 'D9779B' },
}

const dia = (y, m, d) => new Date(Date.UTC(y, m - 1, d))
const soma = (dt, n) => new Date(dt.getTime() + n * 864e5)
const semanas = (a, b) => Math.round((b - a) / (7 * 864e5))

export function pascoa(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31), d2 = ((h + l - 7 * m + 114) % 31) + 1
  return dia(y, mes, d2)
}

// 1º Domingo do Advento: 4 domingos antes do Natal (o 4º é o domingo anterior a 25/12, ou 24/12).
const advento = (y) => {
  const natal = dia(y, 12, 25)
  const quarto = soma(natal, -(natal.getUTCDay() || 7))
  return soma(quarto, -21)
}
const ord = (n) => `${n}º`

/** iso 'YYYY-MM-DD' → { cor, tempo, nome }. Missa de sábado à tarde usa a liturgia do domingo. */
export function liturgia(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  let dt = dia(y, m, d)
  const sabado = dt.getUTCDay() === 6
  if (sabado) dt = soma(dt, 1)
  const ano = dt.getUTCFullYear()
  const domingo = dt.getUTCDay() === 0
  const P = pascoa(ano), cinzas = soma(P, -46), pentecostes = soma(P, 49)
  const adv = advento(ano), natal = dia(ano, 12, 25)
  const dom = soma(dt, -dt.getUTCDay()) // domingo da semana: o número da semana conta a partir dele
  const j2 = dia(ano, 1, 2)
  const epif = soma(j2, (7 - j2.getUTCDay()) % 7) // Brasil: Epifania no domingo entre 2 e 8/1
  const batismo = epif.getUTCDate() >= 7 ? soma(epif, 1) : soma(epif, 7)
  const nome = (n, resto) => (domingo ? `${ord(n)} Domingo ${resto}` : `${n}ª Semana ${resto}`)

  if (dt >= adv && dt < natal) {
    const n = semanas(adv, dom) + 1
    return { tempo: 'Advento', cor: n === 3 && domingo ? 'rosa' : 'roxo', nome: nome(n, 'do Advento') }
  }
  if (dt >= natal) return { tempo: 'Natal', cor: 'branco', nome: domingo ? 'Domingo do Natal' : 'Tempo do Natal' }
  if (dt <= batismo) return { tempo: 'Natal', cor: 'branco', nome: dt.getTime() === batismo.getTime() ? 'Batismo do Senhor' : dt.getTime() === epif.getTime() ? 'Epifania do Senhor' : 'Tempo do Natal' }
  if (dt >= cinzas && dt < soma(P, -7)) {
    const n = semanas(soma(cinzas, 4), dom) + 1 // 1º domingo = domingo depois das Cinzas
    return { tempo: 'Quaresma', cor: n === 4 && domingo ? 'rosa' : 'roxo', nome: dt < soma(cinzas, 4) ? 'Quaresma' : nome(n, 'da Quaresma') }
  }
  if (dt.getTime() === soma(P, -7).getTime()) return { tempo: 'Semana Santa', cor: 'vermelho', nome: 'Domingo de Ramos' }
  if (dt > soma(P, -7) && dt <= soma(P, -3)) return { tempo: 'Semana Santa', cor: dt < soma(P, -3) ? 'roxo' : 'branco', nome: 'Semana Santa' }
  if (dt.getTime() === soma(P, -2).getTime()) return { tempo: 'Semana Santa', cor: 'vermelho', nome: 'Sexta-feira da Paixão' }
  if (dt >= soma(P, -1) && dt < pentecostes) {
    const n = semanas(P, dom) + 1
    return { tempo: 'Páscoa', cor: 'branco', nome: dt.getTime() === P.getTime() ? 'Domingo da Páscoa' : nome(n, 'da Páscoa') }
  }
  if (dt.getTime() === pentecostes.getTime()) return { tempo: 'Páscoa', cor: 'vermelho', nome: 'Domingo de Pentecostes' }
  // Tempo Comum: antes da Quaresma conta a partir do Batismo (2º domingo = 1 semana depois); depois, volta ao número que fecha em 34 antes do Advento.
  const n = dt < cinzas ? semanas(batismo, dom) + 1 : 34 - semanas(dom, soma(adv, -7))
  const festa = dt.getTime() === soma(adv, -7).getTime() ? 'Cristo Rei do Universo' : null
  return { tempo: 'Tempo Comum', cor: 'verde', nome: festa ?? nome(n, 'do Tempo Comum') }
}
