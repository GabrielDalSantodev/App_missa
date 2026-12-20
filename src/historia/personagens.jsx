// Bonecos: cabeça redonda, corpo de túnica, olhos e sorriso. Origem = pés, no centro.
const PELE = '#f3c9a0'
const PALETA = ['#c97b4a', '#5b8c5a', '#b5565a', '#6b6fa8', '#d4a24c', '#4c9aa8']

const BASE = {
  jesus: { robe: '#f7f3ea', manto: '#c4453a', hair: '#6b4a2b', hairStyle: 'longo', beard: '#6b4a2b', halo: true },
  maria: { robe: '#f4f4f4', manto: '#2f63b8', veu: true, halo: true, saia: true },
  anjo: { robe: '#ffffff', hair: '#f2d27a', hairStyle: 'curto', wings: true, halo: true, flutua: true },
  crianca: { robe: '#4b7bd1', hair: '#6b4a2b', hairStyle: 'curto', escala: 0.62 },
  menina: { robe: '#e4799b', hair: '#4a3020', hairStyle: 'trancas', saia: true, escala: 0.62 },
  povo: { hair: '#5a3b24', hairStyle: 'curto', escala: 0.92 },
  soldado: { robe: '#b83a3a', chapeu: 'capacete', hairStyle: 'nenhum', faixa: '#7a2a2a' },
  pobre: { robe: '#8a6e50', manto: '#6f5a43', capuz: true, beard: '#9a9a9a', hairStyle: 'nenhum', escala: 0.95 },
  rei: { robe: '#7b3fa0', manto: '#c8a132', chapeu: 'coroa', beard: '#5a3b24', hair: '#5a3b24', hairStyle: 'curto' },
  padre: { robe: '#2a2a2e', colarinho: true, hair: '#9a9a9a', hairStyle: 'curto' },
  pescador: { robe: '#3f8f8f', chapeu: 'gorro', hair: '#6b4a2b', hairStyle: 'curto', beard: '#6b4a2b' },
  pastor: { robe: '#9a7b4f', hair: '#4a3020', hairStyle: 'curto', escala: 0.64, cajado: true },
  'menino-jesus': { robe: '#fff', hair: '#8a6a3a', hairStyle: 'curto', halo: true, escala: 0.4 },
  mulher: { robe: '#8a4f9a', manto: '#d8c3e0', veu: true, saia: true },
  doente: { robe: '#8f9aa3', pele: '#e6d6b6', chapeu: 'faixa', hair: '#777', hairStyle: 'calvo', escala: 0.95 },
  santo: { halo: true, hair: '#5a3b24', hairStyle: 'curto', robe: '#6b6fa8' },
}

// Aparência do protagonista de cada história ("santo" ou "maria").
export const VISUAL = {
  'sao-pedro': { santo: { robe: '#3b78b4', manto: '#d8b04c', hair: '#c9c9c9', hairStyle: 'curto', beard: '#c9c9c9' } },
  'santo-antonio': { santo: { robe: '#7a5230', faixa: '#efe6cf', hair: '#5a3b24', hairStyle: 'calvo' } },
  'sao-sebastiao': { santo: { robe: '#b5453a', manto: '#2c4f9c', hair: '#5a3b24', hairStyle: 'curto' } },
  'sao-roque': { santo: { robe: '#8b6b45', manto: '#5b4630', chapeu: 'chapeu', hair: '#5a3b24', hairStyle: 'longo', beard: '#5a3b24', cajado: true } },
  'sao-jose': { santo: { robe: '#8a5a2b', manto: '#d3b27a', hair: '#5a3b24', hairStyle: 'curto', beard: '#5a3b24' } },
  'sao-paulo': { santo: { robe: '#8a2f4a', manto: '#efe4cc', hair: '#3a2a20', hairStyle: 'calvo', beard: '#3a2a20' } },
  'sagrado-coracao': { santo: { robe: '#2e2e3a', manto: '#2e2e3a', veu: true, saia: true, hairStyle: 'nenhum', halo: false } },
  'nossa-senhora-do-carmo': { maria: { manto: '#6b4a2b', robe: '#f1ece0' } },
  'nossa-senhora-de-fatima': { maria: { manto: '#ffffff', robe: '#fbf8ef' } },
  'perpetuo-socorro': { maria: { manto: '#2c7a5a', robe: '#b73a3a' } },
  'maria-auxiliadora': { maria: { manto: '#2f63b8', robe: '#f4e7b4', chapeu: 'coroa' } },
  'imaculada-conceicao': { maria: { manto: '#f6f6f6', robe: '#f6f6f6', faixa: '#4a86d8' } },
  'nossa-senhora-do-rosario': { maria: { manto: '#2f63b8', robe: '#f7f7f7' } },
}

export function especificar(papel, chave, i) {
  const base = BASE[papel] ?? BASE.povo
  const proprio = VISUAL[chave]?.[papel] ?? {}
  const variado = ['povo', 'mulher'].includes(papel) ? { robe: PALETA[i % PALETA.length] } : {}
  return { ...base, ...variado, ...proprio }
}

export function Boneco({ spec: s, x, y, delay = 0, dir = 1 }) {
  const pele = s.pele ?? PELE
  const traco = 'rgba(0,0,0,.2)'
  const robe = s.saia ? 'M-22,-104 Q0,-114 22,-104 L48,-2 Q0,12 -48,-2Z' : 'M-22,-104 Q0,-114 22,-104 L35,-2 Q0,10 -35,-2Z'
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="ator" style={{ '--dx': `${dir * 160}px`, animationDelay: `${delay}s` }} onClick={(e) => { const g = e.currentTarget; g.classList.remove('pula'); void g.getBoundingClientRect(); g.classList.add('pula') }}>
        <ellipse cx="0" cy="4" rx={s.saia ? 46 : 38} ry="8" fill="#000" opacity=".18" />
        <g transform={`scale(${s.escala ?? 1})`}>
          <g className={s.flutua ? 'flutua' : 'bob'} style={{ animationDelay: `${delay * 0.7}s` }}>
            {s.wings && (
              <g className="asas" fill="#fff" stroke="#d6dcec" strokeWidth="3">
                <ellipse cx="-44" cy="-98" rx="16" ry="48" transform="rotate(26 -44 -98)" /><ellipse cx="44" cy="-98" rx="16" ry="48" transform="rotate(-26 44 -98)" />
              </g>
            )}
            {s.manto && <path d="M-28,-108 Q0,-124 28,-108 L50,-4 Q0,14 -50,-4Z" fill={s.manto} stroke={traco} strokeWidth="2.5" />}
            <path d={robe} fill={s.robe} stroke={traco} strokeWidth="2.5" />
            {s.faixa && <rect x="-30" y="-60" width="60" height="9" rx="4" fill={s.faixa} />}
            {s.colarinho && <rect x="-9" y="-108" width="18" height="8" fill="#fff" />}
            <path d="M-24,-98 Q-46,-70 -37,-44" stroke={s.robe} strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx="-37" cy="-42" r="7" fill={pele} />
            <path d="M24,-98 Q46,-70 37,-44" stroke={s.robe} strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx="37" cy="-42" r="7" fill={pele} />
            {s.cajado && <path d="M44,-30 V-170" stroke="#7a5230" strokeWidth="6" strokeLinecap="round" fill="none" />}
            {(s.veu || s.capuz) && <path d="M-31,-128 Q-31,-176 0,-178 Q31,-176 31,-128 L28,-100 L-28,-100Z" fill={s.manto ?? s.robe} stroke={traco} strokeWidth="2.5" />}
            {s.hairStyle === 'longo' && <ellipse cx="0" cy="-122" rx="30" ry="36" fill={s.hair} />}
            {s.hairStyle === 'trancas' && <><ellipse cx="-27" cy="-108" rx="7" ry="22" fill={s.hair} /><ellipse cx="27" cy="-108" rx="7" ry="22" fill={s.hair} /></>}
            <circle cx="0" cy="-132" r="26" fill={pele} stroke={traco} strokeWidth="2.5" />
            {['curto', 'trancas', 'longo'].includes(s.hairStyle) && <path d="M-26,-134 Q-25,-164 0,-164 Q25,-164 26,-134 Q14,-150 0,-150 Q-14,-150 -26,-134Z" fill={s.hair} />}
            {s.hairStyle === 'calvo' && <><ellipse cx="-24" cy="-130" rx="5" ry="10" fill={s.hair} /><ellipse cx="24" cy="-130" rx="5" ry="10" fill={s.hair} /></>}
            {s.beard && <path d="M-23,-128 Q-23,-95 0,-90 Q23,-95 23,-128 Q12,-113 0,-115 Q-12,-113 -23,-128Z" fill={s.beard} />}
            <circle cx="-9" cy="-133" r="3.2" fill="#3b2a20" /><circle cx="9" cy="-133" r="3.2" fill="#3b2a20" />
            <circle cx="-8" cy="-134" r="1" fill="#fff" /><circle cx="10" cy="-134" r="1" fill="#fff" />
            <path d="M-8,-123 Q0,-115 8,-123" stroke="#7a3a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            {!s.beard && <><circle cx="-16" cy="-124" r="4.5" fill="#f08a8a" opacity=".45" /><circle cx="16" cy="-124" r="4.5" fill="#f08a8a" opacity=".45" /></>}
            {s.chapeu === 'capacete' && <><path d="M-28,-138 Q-28,-170 0,-170 Q28,-170 28,-138 L28,-134 L-28,-134Z" fill="#9aa3ad" stroke={traco} strokeWidth="2.5" /><path d="M0,-170 Q-6,-190 8,-192 Q4,-180 12,-170Z" fill="#c4453a" /></>}
            {s.chapeu === 'coroa' && <path d="M-19,-156 L-19,-174 L-9,-164 L0,-178 L9,-164 L19,-174 L19,-156Z" fill="#e8b923" stroke="#b8860b" strokeWidth="2.5" />}
            {s.chapeu === 'chapeu' && <><ellipse cx="0" cy="-152" rx="42" ry="9" fill="#6b4a2b" stroke={traco} strokeWidth="2.5" /><path d="M-24,-152 Q-22,-178 0,-178 Q22,-178 24,-152Z" fill="#7a5230" stroke={traco} strokeWidth="2.5" /></>}
            {s.chapeu === 'gorro' && <path d="M-26,-146 Q0,-178 26,-146Z" fill={s.robe} stroke={traco} strokeWidth="2.5" />}
            {s.chapeu === 'faixa' && <rect x="-27" y="-152" width="54" height="11" rx="5" fill="#fff" stroke={traco} strokeWidth="2" />}
            {s.halo && <ellipse className="halo" cx="0" cy="-182" rx="28" ry="8" fill="#ffe27a" fillOpacity=".5" stroke="#e8b923" strokeWidth="4" />}
          </g>
        </g>
      </g>
    </g>
  )
}
