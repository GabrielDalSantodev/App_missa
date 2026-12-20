// Objetos grandes de fundo (FUNDO) e pequenos da frente (CHAO). Origem = base, no centro.
export const FUNDO = {
  barco: () => (
    <g className="balanca">
      <path d="M-160,-34 L160,-34 Q128,34 74,40 L-74,40 Q-128,34 -160,-34Z" fill="#8a5a33" stroke="#5a3a20" strokeWidth="4" />
      <rect x="-5" y="-270" width="10" height="240" fill="#5a3a20" />
      <path d="M8,-260 Q130,-170 100,-64 L8,-64Z" fill="#fff8e8" stroke="#d8c9a0" strokeWidth="3" />
      <path d="M-8,-236 Q-96,-150 -76,-64 L-8,-64Z" fill="#fdf0d0" stroke="#d8c9a0" strokeWidth="3" />
      <path d="M5,-270 L56,-254 L5,-238Z" fill="#c4453a" />
    </g>
  ),
  igreja: () => (
    <g>
      <rect x="-150" y="-150" width="300" height="150" fill="#f3e6c8" stroke="#00000022" strokeWidth="3" />
      <polygon points="-166,-150 166,-150 0,-244" fill="#a8553a" />
      <rect x="-46" y="-270" width="92" height="270" fill="#efdcb2" stroke="#00000022" strokeWidth="3" />
      <polygon points="-58,-270 58,-270 0,-352" fill="#8c3f2c" />
      <rect x="-3" y="-402" width="6" height="52" fill="#e8b923" /><rect x="-17" y="-388" width="34" height="6" fill="#e8b923" />
      <path d="M-26,0 V-52 a26,26 0 0 1 52,0 V0Z" fill="#7a4a2a" />
      <path className="janela" d="M-110,-70 v-50 a18,18 0 0 1 36,0 v50Z M74,-70 v-50 a18,18 0 0 1 36,0 v50Z M-14,-196 v-34 a14,14 0 0 1 28,0 v34Z" fill="#ffd966" />
    </g>
  ),
  casa: () => (
    <g>
      <rect x="-95" y="-112" width="190" height="112" fill="#e9d3a8" stroke="#00000022" strokeWidth="3" />
      <polygon points="-110,-112 110,-112 0,-196" fill="#b5563a" />
      <rect x="-20" y="-64" width="40" height="64" fill="#7a4a2a" />
      <rect className="janela" x="44" y="-92" width="34" height="34" fill="#ffd966" /><path d="M61,-92 v34 M44,-75 h34" stroke="#8a5a33" strokeWidth="4" />
    </g>
  ),
  templo: () => (
    <g>
      <rect x="-215" y="-14" width="430" height="14" fill="#cbbd9f" /><rect x="-225" y="0" width="450" height="8" fill="#b9ab8c" />
      {[-170, -102, -34, 34, 102, 144].map((x) => <rect key={x} x={x - 14} y="-168" width="28" height="154" fill="#efe6d0" stroke="#00000018" strokeWidth="3" />)}
      <rect x="-210" y="-184" width="420" height="16" fill="#d9ccb0" /><polygon points="-216,-184 216,-184 0,-262" fill="#e2d6ba" stroke="#00000018" strokeWidth="3" />
    </g>
  ),
  castelo: () => (
    <g fill="#9aa3ad" stroke="#00000022" strokeWidth="3">
      <rect x="-130" y="-160" width="260" height="160" />
      <rect x="-180" y="-230" width="64" height="230" /><rect x="116" y="-230" width="64" height="230" />
      <polygon points="-190,-230 -106,-230 -148,-290" fill="#7a4a6a" /><polygon points="106,-230 190,-230 148,-290" fill="#7a4a6a" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-124 + i * 38} y="-176" width="22" height="18" />)}
      <path d="M-28,0 V-60 a28,28 0 0 1 56,0 V0Z" fill="#3a3040" />
    </g>
  ),
  arvore: () => (
    <g>
      <rect x="-16" y="-130" width="32" height="130" fill="#7a5230" />
      <g className="sway"><circle cx="0" cy="-190" r="88" fill="#4f9f4f" /><circle cx="-62" cy="-150" r="60" fill="#5aae55" /><circle cx="62" cy="-150" r="60" fill="#468e48" /></g>
    </g>
  ),
  muralha: () => (
    <g>
      <rect x="-320" y="-130" width="640" height="130" fill="#cdbf9c" stroke="#00000022" strokeWidth="3" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-316 + i * 40} y="-152" width="26" height="24" fill="#cdbf9c" stroke="#00000018" strokeWidth="2" />)}
      <path d="M-44,0 V-70 a44,44 0 0 1 88,0 V0Z" fill="#3a2f28" />
      <path d="M-300,-70 h250 M50,-70 h250 M-300,-30 h250 M50,-30 h250" stroke="#00000018" strokeWidth="3" />
    </g>
  ),
  altar: () => (
    <g>
      <rect x="-120" y="-76" width="240" height="76" fill="#e6dfcf" stroke="#00000022" strokeWidth="3" />
      <rect x="-130" y="-86" width="260" height="14" fill="#fff" stroke="#00000018" strokeWidth="2" />
      <rect x="-5" y="-176" width="10" height="92" fill="#e8b923" /><rect x="-26" y="-154" width="52" height="10" fill="#e8b923" />
      {[-84, 84].map((x) => <g key={x}><rect x={x - 6} y="-130" width="12" height="44" fill="#fff" /><ellipse className="chama" cx={x} cy="-140" rx="6" ry="12" fill="#ffd34d" /></g>)}
    </g>
  ),
}

const Pino = ({ x, h, c }) => <g><rect x={x - 6} y={-h} width="12" height={h} rx="6" fill={c} /></g>

export const CHAO = {
  peixes: () => (
    <g>{[[-52, -10, 0], [4, -34, 0.6], [48, -4, 1.1]].map(([x, y, d], i) => (
      <g key={i} transform={`translate(${x} ${y})`}><g className="peixe" style={{ animationDelay: `${d}s` }}>
        <path d="M-30,0 Q-10,-18 18,-4 Q-10,14 -30,0Z" fill="#7fc4e8" stroke="#3b86b0" strokeWidth="2" /><path d="M16,-4 L36,-18 L36,10Z" fill="#5aa8d0" /><circle cx="-18" cy="-4" r="2.4" fill="#123" />
      </g></g>))}</g>
  ),
  pao: () => (
    <g><ellipse cx="-22" cy="-14" rx="30" ry="16" fill="#d9a35a" stroke="#a8742f" strokeWidth="3" /><ellipse cx="26" cy="-12" rx="28" ry="15" fill="#e2ae65" stroke="#a8742f" strokeWidth="3" /><path d="M-34,-20 l8,8 M-20,-24 l8,8 M18,-18 l8,8 M32,-20 l8,8" stroke="#a8742f" strokeWidth="3" /></g>
  ),
  cruz: () => (<g><rect x="-8" y="-130" width="16" height="130" rx="3" fill="#8a5a33" stroke="#5a3a20" strokeWidth="3" /><rect x="-38" y="-100" width="76" height="16" rx="3" fill="#8a5a33" stroke="#5a3a20" strokeWidth="3" /></g>),
  rosas: () => (
    <g>{[[-34, 70], [0, 96], [34, 62]].map(([x, h], i) => (
      <g key={i}><path d={`M${x},0 Q${x + 4},${-h / 2} ${x},${-h}`} stroke="#3f8f4a" strokeWidth="5" fill="none" /><ellipse cx={x + 12} cy={-h / 2} rx="12" ry="6" fill="#4faa5a" transform={`rotate(-25 ${x + 12} ${-h / 2})`} />
        <circle cx={x} cy={-h} r="16" fill="#d94a6a" /><circle cx={x} cy={-h} r="9" fill="#f28aa6" /><circle cx={x} cy={-h} r="3.5" fill="#b5314f" /></g>))}</g>
  ),
  vela: () => (
    <g>{[[-34, 56], [0, 74], [34, 48]].map(([x, h], i) => (
      <g key={i}><rect x={x - 9} y={-h} width="18" height={h} rx="3" fill="#fbf6e6" stroke="#d8cfb0" strokeWidth="2" /><ellipse className="chama" cx={x} cy={-h - 14} rx="8" ry="15" fill="#ffd34d" style={{ animationDelay: `${i * 0.3}s` }} /><ellipse cx={x} cy={-h - 11} rx="4" ry="8" fill="#fff3b0" /></g>))}</g>
  ),
  coracao: () => (
    <g><circle cx="0" cy="-60" r="70" fill="#ffd34d" opacity=".25" className="pulsa" />
      <g className="pulsa"><path d="M0,-4 C-62,-52 -36,-108 0,-76 C36,-108 62,-52 0,-4Z" fill="#d63a3a" stroke="#9a1f1f" strokeWidth="4" />
        <path d="M-22,-70 q-8,-12 6,-18" stroke="#ff9a9a" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M-26,-56 q26,-14 52,0" stroke="#e8b923" strokeWidth="4" fill="none" strokeDasharray="6 5" /><rect x="-3" y="-120" width="6" height="30" fill="#e8b923" /><rect x="-14" y="-110" width="28" height="6" fill="#e8b923" /></g></g>
  ),
  rosario: () => (
    <g>{Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 40} cy={-62 + Math.sin(a) * 40} r={i % 5 === 0 ? 8 : 5.5} fill={i % 5 === 0 ? '#f4eefc' : '#e0508a'} stroke="#7a2d52" strokeWidth="1.5" /> })}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx="0" cy={-18 + i * 12 + 30} r="5.5" fill="#e0508a" stroke="#7a2d52" strokeWidth="1.5" />)}
      <rect x="-3" y="30" width="6" height="26" fill="#e8b923" /><rect x="-10" y="36" width="20" height="5" fill="#e8b923" /></g>
  ),
  livro: () => (
    <g><path d="M-46,-6 L0,-16 L46,-6 V-40 L0,-50 L-46,-40Z" fill="#8a3a3a" /><path d="M-42,-10 L0,-20 V-52 L-42,-42Z" fill="#fffaf0" stroke="#c8b98f" strokeWidth="2" /><path d="M42,-10 L0,-20 V-52 L42,-42Z" fill="#fff" stroke="#c8b98f" strokeWidth="2" /><path d="M-34,-36 l28,-7 M-34,-28 l28,-7 M34,-36 l-28,-7 M34,-28 l-28,-7" stroke="#b9a97d" strokeWidth="2" /></g>
  ),
  ovelha: () => (
    <g><g fill="#fff" stroke="#d8d8d8" strokeWidth="2"><circle cx="-16" cy="-34" r="22" /><circle cx="10" cy="-40" r="24" /><circle cx="30" cy="-28" r="18" /><circle cx="-2" cy="-22" r="20" /></g><ellipse cx="-40" cy="-34" rx="12" ry="14" fill="#3a3030" /><circle cx="-44" cy="-38" r="2" fill="#fff" /><path d="M-24,-10 v12 M0,-6 v10 M24,-10 v12" stroke="#3a3030" strokeWidth="5" strokeLinecap="round" /></g>
  ),
  cachorro: () => (
    <g><ellipse cx="0" cy="-30" rx="34" ry="20" fill="#b5834f" /><circle cx="-34" cy="-46" r="17" fill="#c8945c" /><ellipse cx="-46" cy="-52" rx="6" ry="12" fill="#8a5a33" transform="rotate(18 -46 -52)" /><circle cx="-39" cy="-48" r="2.4" fill="#123" /><circle cx="-48" cy="-42" r="3.6" fill="#222" />
      <path className="rabo" d="M30,-36 q22,-12 20,-34" stroke="#b5834f" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M-18,-12 v14 M18,-12 v14" stroke="#9a6b3c" strokeWidth="7" strokeLinecap="round" /></g>
  ),
  estrela: () => (<g className="pisca"><polygon points="0,-110 14,-80 46,-76 22,-54 28,-22 0,-38 -28,-22 -22,-54 -46,-76 -14,-80" fill="#ffd34d" stroke="#e8b923" strokeWidth="3" /><circle cx="0" cy="-64" r="46" fill="#ffe27a" opacity=".25" /></g>),
  chave: () => (
    <g transform="rotate(-18)"><circle cx="0" cy="-92" r="20" fill="none" stroke="#e8b923" strokeWidth="9" /><rect x="-5" y="-74" width="10" height="72" fill="#e8b923" /><rect x="5" y="-26" width="18" height="8" fill="#e8b923" /><rect x="5" y="-10" width="14" height="8" fill="#e8b923" /></g>
  ),
  flechas: () => (
    <g>{[[-30, -8], [0, 0], [30, 8]].map(([x, r], i) => <g key={i} transform={`translate(${x} 0) rotate(${r})`}><rect x="-2" y="-96" width="4" height="96" fill="#7a5230" /><path d="M-9,-96 l9,-12 l9,12 l-9,-5Z" fill="#9aa3ad" /><path d="M-8,-8 l8,-18 l8,18 M-8,-20 l8,-18 l8,18" fill="none" stroke="#c4453a" strokeWidth="3" /></g>)}</g>
  ),
  pomba: () => (
    <g className="voa" transform="translate(0 -110)"><ellipse cx="0" cy="0" rx="26" ry="14" fill="#fff" stroke="#d8dde6" strokeWidth="2" /><circle cx="-24" cy="-8" r="10" fill="#fff" stroke="#d8dde6" strokeWidth="2" /><path d="M-34,-8 l-9,3 l9,3Z" fill="#f0a33a" /><circle cx="-27" cy="-10" r="1.8" fill="#123" />
      <path className="asa" d="M-4,-6 Q8,-48 38,-40 Q22,-20 14,-4Z" fill="#fff" stroke="#d8dde6" strokeWidth="2" /><path d="M20,2 L52,10 L24,10Z" fill="#fff" stroke="#d8dde6" strokeWidth="2" /></g>
  ),
  lirio: () => (
    <g>{[[-26, 64, -12], [0, 92, 0], [26, 58, 12]].map(([x, h, r], i) => (
      <g key={i} transform={`rotate(${r} ${x} 0)`}><path d={`M${x},0 V${-h}`} stroke="#3f8f4a" strokeWidth="5" /><path d={`M${x - 15},${-h - 22} Q${x},${-h + 8} ${x + 15},${-h - 22} Q${x},${-h - 36} ${x - 15},${-h - 22}Z`} fill="#fff" stroke="#d4d9e4" strokeWidth="2" /><circle cx={x} cy={-h - 20} r="3" fill="#ffd34d" /></g>))}</g>
  ),
  coroa: () => (<g><path d="M-36,-10 L-36,-52 L-18,-30 L0,-62 L18,-30 L36,-52 L36,-10Z" fill="#e8b923" stroke="#b8860b" strokeWidth="3" /><circle cx="0" cy="-24" r="5" fill="#d63a3a" /><circle cx="-22" cy="-22" r="3.5" fill="#4a86d8" /><circle cx="22" cy="-22" r="3.5" fill="#4a86d8" /></g>),
  luz: () => (
    <g className="gira" style={{ transformOrigin: '0px -80px' }}>{Array.from({ length: 10 }, (_, i) => <polygon key={i} points="0,-80 -10,-190 10,-190" fill="#ffe27a" opacity=".55" transform={`rotate(${i * 36} 0 -80)`} />)}<circle cx="0" cy="-80" r="34" fill="#fff6c0" opacity=".9" /></g>
  ),
  ferramentas: () => (
    <g><g transform="rotate(-30 0 -40)"><rect x="-4" y="-90" width="8" height="90" fill="#8a5a33" /><rect x="-22" y="-98" width="44" height="18" rx="3" fill="#8f98a3" /></g>
      <g transform="rotate(32 0 -40)"><rect x="-4" y="-90" width="8" height="90" fill="#8a5a33" /><polygon points="-6,-84 -6,-30 -34,-30" fill="#b9c1ca" /></g></g>
  ),
  carta: () => (<g><rect x="-44" y="-52" width="88" height="46" rx="6" fill="#f6ecd2" stroke="#c8b98f" strokeWidth="3" /><path d="M-30,-40 h60 M-30,-30 h60 M-30,-20 h40" stroke="#b9a97d" strokeWidth="3" /><circle cx="30" cy="-18" r="7" fill="#c4453a" /></g>),
}
